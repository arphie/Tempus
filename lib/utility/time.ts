/**
 * Checks if a given timestamp (in milliseconds) is within the last 2 hours.
 * @param timestampInMs - The timestamp to check, in milliseconds since the Unix epoch.
 * @returns `true` if the timestamp is within the last 2 hours, `false` otherwise.
 */
export function isWithinLastTwoHours(timestampInMs: number): boolean {
    const now = Date.now();
    const twoHoursInMs = 2 * 60 * 60 * 1000;
    const twoHoursAgo = now - twoHoursInMs;

    // Check if the timestamp is between 2 hours ago and now.
    return timestampInMs >= twoHoursAgo && timestampInMs <= now;
}