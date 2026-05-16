import api from '../api/client';

const unwrap = (res) => res.data;

const paymentService = {
  createDonationInvoice: (payload) =>
    api.post('/api/Payments/create-donation-invoice', payload).then(unwrap),
};

export default paymentService;
