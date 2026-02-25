/**
 * Notification Service
 * 
 * Purpose: Manages local push notifications for daily expense reminders
 * 
 * Features:
 * - Request notification permissions (only when user enables reminder)
 * - Schedule daily repeating notifications at user-selected time
 * - Cancel scheduled notifications when user disables reminder
 * - Handle notification channels (Android)
 * 
 * Privacy: Uses LOCAL notifications only - no Firebase, no backend, no tracking
 */

import notifee, { TimestampTrigger, TriggerType, AuthorizationStatus, RepeatFrequency } from '@notifee/react-native';

// Android notification channel ID for daily reminders
const CHANNEL_ID = 'daily-reminder';
// Unique notification ID for scheduled daily reminder
const NOTIFICATION_ID = 'daily-expense-reminder';

export const notificationService = {
  /**
   * Request notification permission from user
   * Called only when user enables daily reminder toggle
   * @returns true if permission granted, false otherwise
   */
  async requestPermission(): Promise<boolean> {
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus === AuthorizationStatus.AUTHORIZED;
  },

  /**
   * Check current notification permission status
   * @returns true if notifications are authorized
   */
  async checkPermission(): Promise<boolean> {
    const settings = await notifee.getNotificationSettings();
    return settings.authorizationStatus === AuthorizationStatus.AUTHORIZED;
  },

  /**
   * Create Android notification channel for daily reminders
   * Required for Android 8.0+ to display notifications
   */
  async createChannel(): Promise<void> {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: 'Daily Reminders',
      importance: 4, // High importance for reliable delivery
    });
  },

  /**
   * Schedule a daily repeating notification at specified time
   * 
   * Workflow:
   * 1. Creates notification channel (Android)
   * 2. Cancels any existing reminder to prevent duplicates
   * 3. Calculates next occurrence of target time
   * 4. Schedules notification with daily repeat
   * 
   * @param hour - Hour in 24-hour format (0-23)
   * @param minute - Minute (0-59)
   */
  async scheduleDailyReminder(hour: number, minute: number): Promise<void> {
    await this.createChannel();
    await this.cancelDailyReminder(); // Prevent duplicate notifications

    const now = new Date();
    const scheduledDate = new Date();
    scheduledDate.setHours(hour, minute, 0, 0);

    // If time has passed today, schedule for tomorrow
    if (scheduledDate <= now) {
      scheduledDate.setDate(scheduledDate.getDate() + 1);
    }

    // Create trigger for daily repeating notification
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: scheduledDate.getTime(),
      repeatFrequency: RepeatFrequency.DAILY, // Repeats every 24 hours
    };

    // Schedule the notification with trigger
    await notifee.createTriggerNotification(
      {
        id: NOTIFICATION_ID,
        title: 'Daily Expense Tracker',
        body: 'Did you spend anything today?', // User-friendly, non-spammy message
        android: {
          channelId: CHANNEL_ID,
          smallIcon: 'ic_stat_notification',
          pressAction: {
            id: 'default', // Opens app when notification tapped
          },
        },
      },
      trigger
    );
  },

  /**
   * Cancel the scheduled daily reminder
   * Called when user disables reminder toggle
   */
  async cancelDailyReminder(): Promise<void> {
    const triggers = await notifee.getTriggerNotificationIds();
    if (triggers.includes(NOTIFICATION_ID)) {
      await notifee.cancelTriggerNotification(NOTIFICATION_ID);
    }
  },
};
