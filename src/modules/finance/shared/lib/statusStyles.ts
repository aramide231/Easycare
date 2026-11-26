/** Tailwind class maps for common finance status badges. */

export const paymentStatusStyles: Record<string, string> = {
  paid: "bg-green-50 text-green-700 border border-green-200",
  unpaid: "bg-red-50 text-red-700 border border-red-200",
  partial: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  cancelled: "bg-gray-100 text-gray-500 border border-gray-200",
};

export const claimStatusStyles: Record<string, string> = {
  approved: "bg-green-50 text-green-700 border border-green-200",
  pending: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  rejected: "bg-red-50 text-red-700 border border-red-200",
  queried: "bg-orange-50 text-orange-700 border border-orange-200",
};

export const escalationLevelStyles: Record<string, string> = {
  low: "bg-blue-50 text-blue-700 border border-blue-200",
  medium: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  high: "bg-red-50 text-red-700 border border-red-200",
};

export const preAuthStatusStyles: Record<string, string> = {
  approved: "bg-green-50 text-green-700 border border-green-200",
  pending: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  rejected: "bg-red-50 text-red-700 border border-red-200",
  expired: "bg-gray-100 text-gray-500 border border-gray-200",
};

export const payerTypeStyles: Record<string, string> = {
  self: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  hmo: "bg-purple-50 text-purple-700 border border-purple-200",
  nhis: "bg-teal-50 text-teal-700 border border-teal-200",
};
