import api from '../api/client';

const unwrap = (res) => res.data;

const notificationService = {
  getMyNotifications: () =>
    api.get('/api/Notification/my-notifications').then(unwrap),
  markAsRead: (id) =>
    api.put(`/api/Notification/mark-read/${id}`).then(unwrap),
};

export default notificationService;
