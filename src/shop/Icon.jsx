import React from 'react';

const paths = {
  bag: 'M5 8h14l1.5 13h-17L5 8Zm4 2V6a3 3 0 0 1 6 0v4',
  compare: 'M4 20h16M6 17v-6m6 6V4m6 13V8',
  search: 'M21 21l-5-5m2-5.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  up: 'M12 20V4m-6 6 6-6 6 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  bean: 'M7 5c4-3 9-3 12 0s3 8 0 12-9 5-13 2C2 16 3 9 7 5Zm-1 14c2-5 8-7 12-15',
  brew: 'M4 4h16l-5 11H9L4 4Zm6 11v4m4-4v4M7 20h10',
  cup: 'M4 8h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Zm13 1h2a2 2 0 0 1 0 4h-2M3 21h16M8 5V3m5 2V2',
  box: 'M4 7l8-4 8 4v10l-8 4-8-4V7Zm0 0 8 4 8-4m-8 4v10M8 5l8 4',
  check: 'm5 12 4 4L19 6',
  heart: 'M12 20 4.7 12.9C-.1 8 6.7 2.4 12 7.7c5.3-5.3 12.1.3 7.3 5.2L12 20Z',
};

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
