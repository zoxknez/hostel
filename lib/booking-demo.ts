import { roomsData } from './data';
export const isBookingDemo = () => process.env.VERCEL_ENV === 'preview';
export const demoRooms = roomsData.map((item, index) => ({
 id: `demo-${item.id}`, name: item.title, slug: item.id, type: index ? 'DORM' : 'PRIVATE',
 pricePerNight: [34,20,17][index], capacity: [2,4,6][index], beds:[2,4,6][index],
 description:item.description,amenities:item.features.map(x=>x.title),images:item.images,isActive:true,sortOrder:index,
}));
