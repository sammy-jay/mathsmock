/* What has been set up outside the app. Everything here is optional: without its
   keys a feature stays off and the rest of the app works as before. */

const value = (name: string): string => process.env[name]?.trim() ?? "";

/** The app's public address, with no slash at the end. Links in emails use this and never the request's Host header, which anyone can forge. */
export const appUrl = (): string => value("APP_URL").replace(/\/+$/, "");

export const mailReady = (): boolean => Boolean(value("RESEND_API_KEY") && value("MAIL_FROM") && appUrl());
export const paystackReady = (): boolean => Boolean(value("PAYSTACK_SECRET_KEY"));
export const alertAddress = (): string => value("ALERT_EMAIL");
export const cronSecret = (): string => value("CRON_SECRET");

export type Storage = { endpoint: string; bucket: string; region: string; accessKeyId: string; secretAccessKey: string };
export function backupStorage(): Storage | null {
  const storage = {
    endpoint: value("BACKUP_S3_ENDPOINT").replace(/\/+$/, ""),
    bucket: value("BACKUP_S3_BUCKET"),
    region: value("BACKUP_S3_REGION") || "auto",
    accessKeyId: value("BACKUP_S3_ACCESS_KEY_ID"),
    secretAccessKey: value("BACKUP_S3_SECRET_ACCESS_KEY"),
  };
  return storage.endpoint && storage.bucket && storage.accessKeyId && storage.secretAccessKey ? storage : null;
}
export const backupKeepDays = (): number => Math.max(1, Number(value("BACKUP_KEEP_DAYS")) || 30);
