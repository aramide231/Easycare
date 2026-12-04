/**
 * Represents a staff member's attendance record across multiple days.
 */
export type AttendanceRecord = {
  /** Unique identifier for the staff member */
  id: string;

  /** Full name of the staff member */
  name: string;

  /** Phone number of the staff member */
  phone: string;

  /**
   * Attendance status per day.
   * Key: day number (1, 2, 3, etc.)
   * Value: true = present (green ✓), false = absent (red ✗)
   */
  attendance: Record<number, boolean>;
};
