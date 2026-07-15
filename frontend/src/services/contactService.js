import api from '../api/axiosConfig';

const createContactFormData = (contact) => {
  const data = new FormData();
  ['name', 'email', 'phone', 'address', 'category', 'favourite'].forEach((key) => data.append(key, contact[key] ?? ''));
  if (contact.photo instanceof File) data.append('photo', contact.photo);
  return data;
};

export const contactService = {
  getAll: () => api.get('/api/contacts'),
  getById: (id) => api.get(`/api/contacts/${id}`),
  create: (contact) => api.post('/api/contacts', createContactFormData(contact)),
  update: (id, contact) => api.put(`/api/contacts/${id}`, createContactFormData(contact)),
  remove: (id) => api.delete(`/api/contacts/${id}`),
};
