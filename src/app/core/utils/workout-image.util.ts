const WORKOUT_IMAGES = [
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=640&q=70&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=640&q=70&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1550345332-09e3ac987658?w=640&q=70&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=640&q=70&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=640&q=70&auto=format&fit=crop'
];

export function workoutImage(id: number): string {
  const index = ((id % WORKOUT_IMAGES.length) + WORKOUT_IMAGES.length) % WORKOUT_IMAGES.length;
  return WORKOUT_IMAGES[index];
}
