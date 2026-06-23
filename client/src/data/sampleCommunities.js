import community1 from '../assets/community/community1.png';
import community2 from '../assets/community/community2.png';
import community3 from '../assets/community/community3.png';
import community4 from '../assets/community/community4.png';
import community5 from '../assets/community/community5.png';

export const communityImages = [community1, community2, community3, community4, community5];

export const sampleCommunities = [
  {
    id: 'sample-education-for-all',
    name: 'Education for All',
    category: 'Education',
    description: 'Learning circles that help students build consistency and confidence.',
    location: 'Hyderabad',
    members: new Array(125).fill(null).map((_, i) => ({ uid: `m-${i}`, name: `Member ${i + 1}`, avatar: null })),
    createdAt: '2026-01-15',
    leader: { name: 'Community Leader', avatar: null },
    image: communityImages[0],
  },
  {
    id: 'sample-women-empowerment',
    name: 'Women Empowerment',
    category: 'Women Empowerment',
    description: 'Mentorship and skill-building programs supporting women empowerment.',
    location: 'Bangalore',
    members: new Array(98).fill(null).map((_, i) => ({ uid: `m-${i}`, name: `Member ${i + 1}`, avatar: null })),
    createdAt: '2026-02-20',
    leader: { name: 'Community Leader', avatar: null },
    image: communityImages[1],
  },
  {
    id: 'sample-animal-welfare',
    name: 'Animal Welfare',
    category: 'Health',
    description: 'Community-driven animal care drives and adoption support.',
    location: 'Chennai',
    members: new Array(145).fill(null).map((_, i) => ({ uid: `m-${i}`, name: `Member ${i + 1}`, avatar: null })),
    createdAt: '2026-03-10',
    leader: { name: 'Community Leader', avatar: null },
    image: communityImages[2],
  },
  {
    id: 'sample-blood-donation',
    name: 'Blood Donation Network',
    category: 'Health',
    description: 'Organize blood donation camps and awareness drives.',
    location: 'Nellore',
    members: new Array(210).fill(null).map((_, i) => ({ uid: `m-${i}`, name: `Member ${i + 1}`, avatar: null })),
    createdAt: '2026-04-05',
    leader: { name: 'Community Leader', avatar: null },
    image: communityImages[3],
  },
  {
    id: 'sample-youth-volunteers',
    name: 'Youth Volunteers',
    category: 'Sports',
    description: 'Youth-led volunteer groups focused on community support and growth.',
    location: 'Hyderabad',
    members: new Array(175).fill(null).map((_, i) => ({ uid: `m-${i}`, name: `Member ${i + 1}`, avatar: null })),
    createdAt: '2026-05-25',
    leader: { name: 'Community Leader', avatar: null },
    image: communityImages[4],
  },
];

