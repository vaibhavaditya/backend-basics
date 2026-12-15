export const formatDuration = (seconds) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const padded = (num) => String(num).padStart(2, '0');

  return hrs > 0
    ? `${hrs}:${padded(mins)}:${padded(secs)}`
    : `${mins}:${padded(secs)}`;
};
