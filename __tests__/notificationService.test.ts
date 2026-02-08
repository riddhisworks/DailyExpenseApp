/**
 * Test Suite for Notification Service
 * 
 * Tests notification permissions, scheduling, and cancellation
 */

import notifee, { AuthorizationStatus, TriggerType, RepeatFrequency } from '@notifee/react-native';
import { notificationService } from '../src/services/notificationService';

// Mock notifee
jest.mock('@notifee/react-native', () => ({
  requestPermission: jest.fn(),
  getNotificationSettings: jest.fn(),
  createChannel: jest.fn(),
  createTriggerNotification: jest.fn(),
  getTriggerNotificationIds: jest.fn(),
  cancelTriggerNotification: jest.fn(),
  AuthorizationStatus: {
    AUTHORIZED: 1,
    DENIED: 2,
  },
  TriggerType: {
    TIMESTAMP: 0,
  },
  RepeatFrequency: {
    DAILY: 0,
  },
}));

describe('Notification Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Request Permission', () => {
    it('should return true when permission is granted', async () => {
      (notifee.requestPermission as jest.Mock).mockResolvedValue({
        authorizationStatus: AuthorizationStatus.AUTHORIZED,
      });

      const result = await notificationService.requestPermission();

      expect(result).toBe(true);
      expect(notifee.requestPermission).toHaveBeenCalled();
    });

    it('should return false when permission is denied', async () => {
      (notifee.requestPermission as jest.Mock).mockResolvedValue({
        authorizationStatus: AuthorizationStatus.DENIED,
      });

      const result = await notificationService.requestPermission();

      expect(result).toBe(false);
    });
  });

  describe('Check Permission', () => {
    it('should return true when notifications are authorized', async () => {
      (notifee.getNotificationSettings as jest.Mock).mockResolvedValue({
        authorizationStatus: AuthorizationStatus.AUTHORIZED,
      });

      const result = await notificationService.checkPermission();

      expect(result).toBe(true);
      expect(notifee.getNotificationSettings).toHaveBeenCalled();
    });

    it('should return false when notifications are not authorized', async () => {
      (notifee.getNotificationSettings as jest.Mock).mockResolvedValue({
        authorizationStatus: AuthorizationStatus.DENIED,
      });

      const result = await notificationService.checkPermission();

      expect(result).toBe(false);
    });
  });

  describe('Create Channel', () => {
    it('should create notification channel with correct configuration', async () => {
      await notificationService.createChannel();

      expect(notifee.createChannel).toHaveBeenCalledWith({
        id: 'daily-reminder',
        name: 'Daily Reminders',
        importance: 4,
      });
    });
  });

  describe('Schedule Daily Reminder', () => {
    beforeEach(() => {
      // Mock current date to 2026-02-06 10:00:00
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-02-06T10:00:00'));
      
      // Mock getTriggerNotificationIds to return the notification ID
      (notifee.getTriggerNotificationIds as jest.Mock).mockResolvedValue(['daily-expense-reminder']);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should schedule notification for same day if time is in future', async () => {
      await notificationService.scheduleDailyReminder(20, 0);

      expect(notifee.createChannel).toHaveBeenCalled();
      expect(notifee.cancelTriggerNotification).toHaveBeenCalledWith('daily-expense-reminder');
      expect(notifee.createTriggerNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'daily-expense-reminder',
          title: 'Daily Expense Tracker',
          body: 'Did you spend anything today?',
          android: {
            channelId: 'daily-reminder',
            pressAction: {
              id: 'default',
            },
          },
        }),
        expect.objectContaining({
          type: TriggerType.TIMESTAMP,
          repeatFrequency: RepeatFrequency.DAILY,
        })
      );
    });

    it('should schedule notification for next day if time has passed', async () => {
      // Current time is 10:00, schedule for 9:00 (should be tomorrow)
      await notificationService.scheduleDailyReminder(9, 0);

      expect(notifee.createTriggerNotification).toHaveBeenCalled();
      const callArgs = (notifee.createTriggerNotification as jest.Mock).mock.calls[0];
      const trigger = callArgs[1];
      
      // Verify trigger timestamp is for tomorrow
      const scheduledDate = new Date(trigger.timestamp);
      expect(scheduledDate.getDate()).toBe(7); // Next day
      expect(scheduledDate.getHours()).toBe(9);
      expect(scheduledDate.getMinutes()).toBe(0);
    });

    it('should cancel existing reminder before scheduling new one', async () => {
      await notificationService.scheduleDailyReminder(20, 0);

      expect(notifee.getTriggerNotificationIds).toHaveBeenCalled();
      expect(notifee.cancelTriggerNotification).toHaveBeenCalledWith('daily-expense-reminder');
      expect(notifee.createTriggerNotification).toHaveBeenCalled();
    });
  });

  describe('Cancel Daily Reminder', () => {
    it('should cancel the scheduled notification', async () => {
      // Mock getTriggerNotificationIds to return the notification ID
      (notifee.getTriggerNotificationIds as jest.Mock).mockResolvedValue(['daily-expense-reminder']);
      
      await notificationService.cancelDailyReminder();

      expect(notifee.getTriggerNotificationIds).toHaveBeenCalled();
      expect(notifee.cancelTriggerNotification).toHaveBeenCalledWith('daily-expense-reminder');
    });
  });

  // TODO: Add getScheduledTime function to service if needed
  // describe('Get Scheduled Time', () => {
  //   it('should return null when no notification is scheduled', async () => {
  //     (notifee.getTriggerNotificationIds as jest.Mock) = jest.fn().mockResolvedValue([]);
  //
  //     const result = await notificationService.getScheduledTime();
  //
  //     expect(result).toBeNull();
  //   });
  // });
});
