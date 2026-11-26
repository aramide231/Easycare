export function DashboardLayoutIcon({
  color = "currentColor",
  size = 24,
  className = "",
  ...props
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...props}
    >
      <path
        d="M5 2h14c1.657 0 3 1.343 3 3v6H2V5c0-1.657 1.343-3 3-3zM2 13h9v9H5c-1.657 0-3-1.343-3-3v-6zM13 13h9v6c0 1.657-1.343 3-3 3h-6v-9z"
        fill={color}
      />
    </svg>
  );
}

export function ReceiptIcon({
  color = "currentColor",
  size = 24,
  className = "",
  ...props
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.5 3.5L18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2v14H3v3c0 1.66 1.34 3 3 3h12c1.66 0 3-1.34 3-3V2l-1.5 1.5z M19 19c0 .55-.45 1-1 1s-1-.45-1-1v-3H8V5h11v14z"
        fill={color}
      />
      <path d="M10 7.5h4.5v1.5H10zM10 11.5h4.5v1.5H10z" fill={color} />
      <circle cx="16.5" cy="8.25" r="1.1" fill={color} />
      <circle cx="16.5" cy="12.25" r="1.1" fill={color} />
    </svg>
  );
}

export function AddAlertIcon({
  color = "currentColor",
  size = 24,
  className = "",
  ...props
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13 4.2C16.4 4.8 19 7.7 19 11.5V18h3v2H2v-2h3v-6.5C5 7.7 7.6 4.8 11 4.2V3c0-.55.45-1 1-1s1 .45 1 1v1.2z M11 8.5h2v2h2v2h-2v2h-2v-2H9v-2h2v-2z M9.5 21c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5h-5z"
        fill={color}
      />
    </svg>
  );
}

export function GridMenuIcon({
  color = "currentColor",
  size = 24,
  className = "",
  ...props
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...props}
    >
      <rect x="2" y="3" width="20" height="7" rx="3.5" fill={color} />
      <rect x="2" y="14" width="20" height="7" rx="3.5" fill={color} />
    </svg>
  );
}
