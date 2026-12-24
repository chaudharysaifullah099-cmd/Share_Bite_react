function Icon({ name, size = 18, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
    focusable: 'false',
  }

  const icons = {
    home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    list: <><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" /></>,
    heart: <path d="M20.8 8.6a4.5 4.5 0 0 0-7.8-3L12 6.6l-1-1a4.5 4.5 0 0 0-7.8 3c0 1.4.6 2.7 1.6 3.6L12 19l7.2-6.8c1-.9 1.6-2.2 1.6-3.6Z" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></>,
    chart: <><path d="M4 20h16" /><path d="M7 16V9" /><path d="M12 16V5" /><path d="M17 16v-7" /></>,
    bookmark: <path d="M6 4h12v17l-6-4-6 4V4Z" />,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
    box: <><path d="M12 3 4 7.5 12 12l8-4.5L12 3Z" /><path d="M4 7.5V16.5L12 21l8-4.5V7.5" /><path d="M12 12v9" /></>,
    user: <><path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="8" r="4" /></>,
    mapPin: <><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z" /><circle cx="12" cy="10" r="2.8" /></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07A19.5 19.5 0 0 1 5.17 12.8 19.8 19.8 0 0 1 2.11 4.14 2 2 0 0 1 4.09 2h3a2 2 0 0 1 2 1.72c.13 1 .37 1.98.72 2.92a2 2 0 0 1-.45 2.11L8.09 10a16 16 0 0 0 5.91 5.91l1.27-1.27a2 2 0 0 1 2.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0 1 22 16.9Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    check: <path d="m5 12 4 4 10-10" />,
    x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    arrowLeft: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>,
    trash: <><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
    chevronRight: <path d="m9 18 6-6-6-6" />,
    shield: <path d="M12 3 20 6v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6l8-3Z" />,
    leaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 19 2 19 2c0 .7.7 7.1-5.3 11A7 7 0 0 1 11 20Z" /><path d="M5 21c0-3 1.9-5.8 5.2-7.8" /></>,
    hand: <><path d="M18 11V6a2 2 0 0 0-4 0" /><path d="M14 10V5a2 2 0 0 0-4 0v9" /><path d="M10 9.5V6a2 2 0 0 0-4 0v8a6 6 0 0 0 6 6h2a6 6 0 0 0 6-6v-3a2 2 0 0 0-4 0" /></>,
    truck: <><path d="M14 18V6a2 2 0 0 0-2-2H4v14" /><path d="M14 9h4l3 4v5h-3" /><circle cx="7.5" cy="18.5" r="2.5" /><circle cx="17.5" cy="18.5" r="2.5" /></>,
    building: <><rect x="4" y="3" width="10" height="18" rx="1" /><path d="M14 7h4a2 2 0 0 1 2 2v12" /><path d="M8 7h2" /><path d="M8 11h2" /><path d="M8 15h2" /></>,
    alert: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 16v-4" /><path d="M12 8h.01" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="m22 2-11 11" /></>,
    bell: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7" /><path d="M10 19a2 2 0 0 0 4 0" /></>,
    location: <><circle cx="12" cy="12" r="9" /><path d="M12 3v3" /><path d="M12 18v3" /><path d="M3 12h3" /><path d="M18 12h3" /></>,
    badgeCheck: <><path d="M9 12l2 2 4-4" /><path d="M12 3 14 5l2.8-.2.8 2.7 2.6 1.1-1.3 2.5 1.3 2.5-2.6 1.1-.8 2.7-2.8-.2L12 21l-2-2-2.8.2-.8-2.7-2.6-1.1 1.3-2.5L3.8 8.6l2.6-1.1.8-2.7L10 5l2-2Z" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.7" /></>,
    eyeOff: <><path d="M10.7 5.1A11.5 11.5 0 0 1 12 5c6.5 0 10 7 10 7a15.6 15.6 0 0 1-3.8 4.4" /><path d="M6.2 6.2C2.7 8.2 2 12 2 12s3.5 7 10 7a11.4 11.4 0 0 0 5.8-1.5" /><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" /><path d="m2 2 20 20" /></>,
  }

  return <svg {...common}>{icons[name] || icons.info}</svg>
}

export default Icon
