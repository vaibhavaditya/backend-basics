export const getDaysAgo = (createdAt) => {
  const createdDate = new Date(createdAt);
  const currentDate = new Date();
  const diffInMs = currentDate - createdDate;

  const daysAgo = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  if (daysAgo >= 1) {
    return daysAgo === 1 ? '1 day ago' : `${daysAgo} days ago`;
  }

  const hoursAgo = Math.floor(diffInMs / (1000 * 60 * 60));
  if (hoursAgo >= 1) {
    return hoursAgo === 1 ? '1 hour ago' : `${hoursAgo} hours ago`;
  }

  const minutesAgo = Math.floor(diffInMs / (1000 * 60));
  if (minutesAgo >= 1) {
    return minutesAgo === 1 ? '1 minute ago' : `${minutesAgo} minutes ago`;
  }

  return 'Just now';
};
