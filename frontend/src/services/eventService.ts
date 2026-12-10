import api from './api';
import type { EventItem } from '../types';

export interface EventsQuery {
  search?: string;
  type?: string;
  page?: number;
  limit?: number;
}

export interface EventPayload {
  title: string;
  about?: string;
  description: string;
  imageFile?: File | null;
  gdriveLink?: string;
  eventType?: 'individual' | 'team';
  minTeamSize?: number | null;
  maxTeamSize?: number | null;
  type: EventItem['type'];
  date: string;
  time: string;
  eventStatus?: 'live' | 'ongoing' | 'ended';
  registrationDeadline: string;
  location: string;
  maxRegistrations: number;
  eligibility: 'all' | 'own_college';
  tags: string[];
  attendanceEnabled?: boolean;
  certificatesEnabled?: boolean;
}

export async function getEvents(query: EventsQuery = {}) {
  const { data } = await api.get<EventItem[]>('/events', { params: query });
  return data;
}

export async function getEventById(id: string) {
  const { data } = await api.get<EventItem>(`/events/${id}`);
  return data;
}

/** Build FormData so multer can parse the file on the backend */
function buildFormData(payload: EventPayload): FormData {
  const fd = new FormData();
  fd.append('title', payload.title);
  fd.append('about', payload.about ?? '');
  fd.append('description', payload.description);
  fd.append('eventType', payload.eventType ?? 'individual');
  if (payload.eventType === 'team') {
    fd.append('minTeamSize', String(payload.minTeamSize ?? ''));
    fd.append('maxTeamSize', String(payload.maxTeamSize ?? ''));
  }
  fd.append('type', payload.type);
  fd.append('date', payload.date);
  fd.append('time', payload.time);
  fd.append('eventStatus', payload.eventStatus ?? 'live');
  fd.append('registrationDeadline', payload.registrationDeadline);
  fd.append('location', payload.location);
  fd.append('maxRegistrations', String(payload.maxRegistrations));
  fd.append('eligibility', payload.eligibility);
  payload.tags.forEach((t) => fd.append('tags[]', t));
  fd.append('attendanceEnabled', String(payload.attendanceEnabled ?? true));
  fd.append('certificatesEnabled', String(payload.certificatesEnabled ?? false));
  // Banner image — file upload takes priority over Google Drive link
  if (payload.imageFile) {
    fd.append('bannerImage', payload.imageFile);
  } else if (payload.gdriveLink?.trim()) {
    fd.append('gdriveLink', payload.gdriveLink.trim());
  }
  return fd;
}

export async function createEvent(payload: EventPayload) {
  const { data } = await api.post<EventItem>('/events', buildFormData(payload), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateEvent(id: string, payload: EventPayload) {
  const { data } = await api.put<EventItem>(`/events/${id}`, buildFormData(payload), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deleteEvent(id: string, reason?: string) {
  const { data } = await api.delete<{ msg: string }>(`/events/${id}`, {
    data: { reason: reason || '' },
  });
  return data;
}
