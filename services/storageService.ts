import { Group, UserSettings, SplitType, Friend, UserProfile } from '../types';
import { MOCK_MEMBERS } from '../constants';

const STORAGE_KEY_GROUPS = 'tripsplit_groups';
const STORAGE_KEY_SETTINGS = 'tripsplit_settings';
const STORAGE_KEY_FRIENDS = 'tripsplit_friends';
const STORAGE_KEY_PROFILE = 'tripsplit_profile';

export const getGroups = (): Group[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_GROUPS);
    if (!data) return [];
    const groups: Group[] = JSON.parse(data);
    // Migration: ensure all groups have a status
    return groups.map(g => ({ ...g, status: g.status || 'ACTIVE' }));
  } catch (e) {
    console.error("Failed to load groups", e);
    return [];
  }
};

export const saveGroups = (groups: Group[]) => {
  try {
    localStorage.setItem(STORAGE_KEY_GROUPS, JSON.stringify(groups));
  } catch (e) {
    console.error("Failed to save groups", e);
  }
};

export const getSettings = (): UserSettings => {
  const defaults: UserSettings = { isPremium: false };
  try {
    const data = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!data) return defaults;
    return { ...defaults, ...JSON.parse(data) };
  } catch (e) {
    return defaults;
  }
};

export const saveSettings = (settings: UserSettings) => {
  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
};

// --- User Profile Logic ---

export const getUserProfile = (): UserProfile | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (!data) return null;
    return JSON.parse(data);
  } catch (e) {
    return null;
  }
};

export const saveUserProfile = (profile: UserProfile) => {
  localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
};

export const clearUserProfile = () => {
  localStorage.removeItem(STORAGE_KEY_PROFILE);
};

// --- Friends / Smart Contacts Logic ---

export const getFriends = (): Friend[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_FRIENDS);
    if (!data) return [];
    return JSON.parse(data).sort((a: Friend, b: Friend) => a.name.localeCompare(b.name));
  } catch (e) {
    return [];
  }
};

export const saveFriends = (friends: Friend[]) => {
  localStorage.setItem(STORAGE_KEY_FRIENDS, JSON.stringify(friends));
};

export const addOrUpdateFriend = (friend: Omit<Friend, 'id'>) => {
  const friends = getFriends();
  
  // Try to find existing friend by Phone (best unique ID) or Name
  const existingIndex = friends.findIndex(f => {
    if (friend.phone && f.phone) return f.phone.replace(/\D/g, '') === friend.phone.replace(/\D/g, '');
    return f.name.toLowerCase() === friend.name.toLowerCase();
  });

  if (existingIndex >= 0) {
    // Update existing
    friends[existingIndex] = {
      ...friends[existingIndex],
      ...friend, // Overwrite with new info (e.g. if now has Pix Key)
      id: friends[existingIndex].id
    };
  } else {
    // Add new
    friends.push({
      ...friend,
      id: crypto.randomUUID()
    });
  }
  
  saveFriends(friends);
};

// Helper to seed initial data if empty
export const seedInitialData = () => {
  const existing = getGroups();
  if (existing.length === 0) {
    const demoGroup: Group = {
      id: 'demo-trip-1',
      name: 'Fim de Semana no Rio',
      type: 'TRIP',
      status: 'ACTIVE',
      defaultCurrencyCode: 'BRL',
      createdAt: Date.now(),
      members: [...MOCK_MEMBERS],
      expenses: [
        {
          id: 'e1',
          description: 'Uber do Aeroporto',
          amount: 85.50,
          currencyCode: 'BRL',
          paidBy: 'm1',
          date: new Date().toISOString(),
          category: 'transport',
          splitType: SplitType.EQUAL,
          splits: MOCK_MEMBERS.map(m => ({ memberId: m.id, amount: 28.50 }))
        },
        {
          id: 'e2',
          description: 'Jantar na Churrascaria',
          amount: 450.00,
          currencyCode: 'BRL',
          paidBy: 'm2',
          date: new Date().toISOString(),
          category: 'food',
          splitType: SplitType.EQUAL,
          splits: MOCK_MEMBERS.map(m => ({ memberId: m.id, amount: 150.00 }))
        }
      ]
    };
    saveGroups([demoGroup]);
  }
};