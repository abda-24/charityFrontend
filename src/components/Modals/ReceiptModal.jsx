import React from 'react';
import { useTranslation } from 'react-i18next';

const ReceiptModal = ({ isOpen, onClose, data }) => {
  const { t } = useTranslation();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
      <main className="w-full max-w-[800px] bg-surface-container-lowest rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] overflow-hidden border border-outline-variant/30 relative animate-in zoom-in-95 duration-300">
        {/* Decorative Header Bar */}
        <div className="h-2 w-full bg-gradient-to-r from-primary to-primary-container"></div>

        {/* Header Section */}
        <header className="pt-12 pb-8 px-8 md:px-16 flex flex-col items-center text-center relative">
          <button
            onClick={onClose}
            aria-label={t('receipt.close')}
            className="absolute top-6 start-6 text-on-surface-variant hover:text-primary transition-colors duration-300"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>close</span>
          </button>

          <div className="w-20 h-20 bg-secondary-container rounded-full flex items-center justify-center mb-6 shadow-sm">
            <span className="material-symbols-outlined text-[40px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          </div>

          <h1 className="font-headline-md text-headline-md text-on-surface mb-2">{t('receipt.title')}</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-6">{t('receipt.subtitle')}</p>

          <div className="bg-surface-container-low px-8 py-4 rounded-lg border border-outline-variant/20 inline-block">
            <p className="font-body-md text-body-md text-on-surface-variant mb-1">{t('receipt.amount')}</p>
            <p className="font-display-lg text-display-lg text-primary" dir="ltr">
              {data?.amount ? `${data.amount} ${t('campaignCard.currency')}` : '500.00 EGP'}
            </p>
          </div>
        </header>

        <div className="w-full h-px bg-outline-variant/30"></div>

        <section className="py-8 px-8 md:px-16 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          <div className="space-y-6">
            <h2 className="font-headline-sm text-headline-sm text-on-surface mb-4">{t('receipt.transactionDetails')}</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-outline-variant/20">
                <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">tag</span>
                  {t('receipt.transactionId')}
                </span>
                <span className="font-body-md text-body-md text-on-surface font-semibold" dir="ltr">
                  {data?.transactionId ?? 'TXN-982374-24'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-outline-variant/20">
                <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">calendar_today</span>
                  {t('receipt.dateTime')}
                </span>
                <span className="font-body-md text-body-md text-on-surface font-semibold" dir="ltr">
                  {data?.date ?? '24 Oct 2023, 14:30'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-outline-variant/20">
                <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">campaign</span>
                  {t('receipt.campaignName')}
                </span>
                <span className="font-body-md text-body-md text-on-surface font-semibold">
                  {data?.campaignName ?? '—'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-outline-variant/20">
                <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">corporate_fare</span>
                  {t('receipt.organization')}
                </span>
                <span className="font-body-md text-body-md text-on-surface font-semibold">
                  {data?.organization ?? '—'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-outline-variant/20">
                <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">credit_card</span>
                  {t('receipt.paymentMethod')}
                </span>
                <span className="font-body-md text-body-md text-on-surface font-semibold" dir="ltr">
                  {data?.paymentMethod ?? 'Visa **** 4242'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-surface-container-lowest p-6 rounded-lg border border-outline-variant/30">
            <p className="font-label-caps text-label-caps text-on-surface-variant mb-4 tracking-widest uppercase">
              {t('receipt.scanVerify')}
            </p>
            <div className="w-40 h-40 bg-surface-variant rounded flex items-center justify-center mb-4 relative overflow-hidden">
              <img
                alt="QR Code"
                className="w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCr36EJ98o45W3VhKxZAPV9ChmkPKqVdx9kfT3FE94HiPHuG4hbYbzUw76tBCDkNvqqQ-4DLww7HECuGExf9uLbPRd56LttI3yuqegotgD0moGC6mYRUizdgYzO8_l9g4WkOenozmBqUHH-3lR7W1KdGw8O_fohQC2-LKpyVeMiw_TqidMhGWD67HuHjUVB-pUhcrR0agUFgc663xVNDlKQ-sqCnUXnBzrvbd9yJYpCesGuCD1KH1Ymx14wDhngQFYKG1s35uSbr1CV"
              />
            </div>
            <div className="flex items-center gap-2 text-primary font-body-md text-body-md bg-secondary-container/30 px-3 py-1.5 rounded-full">
              <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
              <span>{t('receipt.verified')}</span>
            </div>
          </div>
        </section>

        <footer className="bg-surface-container-low p-8 flex flex-col sm:flex-row justify-center items-center gap-4 border-t border-outline-variant/30">
          <button className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-on-primary font-body-md text-body-md font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
            <span className="material-symbols-outlined">download</span>
            {t('receipt.downloadPdf')}
          </button>
          <button className="w-full sm:w-auto flex items-center justify-center gap-2 bg-transparent text-primary font-body-md text-body-md font-semibold py-3 px-6 rounded-lg border border-primary hover:bg-primary-container/20 transition-colors duration-300">
            <span className="material-symbols-outlined">share</span>
            {t('receipt.share')}
          </button>
        </footer>
      </main>
    </div>
  );
};

export default ReceiptModal;
