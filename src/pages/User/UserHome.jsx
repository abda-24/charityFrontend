import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import notify from '../../utils/notify';
import { useAuth } from '../../hooks/useAuth';
import gamificationService from '../../services/gamification.service';
import donationService from '../../services/donation.service';

const UserHome = () => {
  const { user, updateUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Specific states requested by user
  const [fullName, setFullName] = useState('');
  const [profileImage, setProfileImage] = useState("https://lh3.googleusercontent.com/aida-public/AB6AXuBD5WyS6tIhFLVrbT9pqdLADFWucXrbco3FlV-I2fyub2Qpndyw6-BvTPbsQCq-7Xzb_F3dDdPbfD8V-KbsrxzAMo3-IB2cCA2NOtZuDZSl7Q5CKWjzWm5XHiLO2rlb5YIcpgKZkfvoJQI3CZFxEnt3Es-5Bc3FIX7bFcTr97i6jeCyyXrHEZdYwnKSqXOC80VuA0C0rGfWkPTt3_eU3RGtjpUdXo0AOcEDLSiD-XG0bgteb70igYWhFrEPXviog79Rs1h1RT3-zPyh");
  const [points, setPoints] = useState(0);
  const [level, setLevel] = useState(1);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageClick = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Save previous image for rollback
    const previousImage = profileImage;
    const objectUrl = URL.createObjectURL(file);
    
    // Optimistic UI update
    setProfileImage(objectUrl);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('ProfileImage', file);

      // Get token from auth context or local storage
      const token = localStorage.getItem('token') || user?.token;
      const baseUrl = import.meta.env.VITE_API_URL || 'https://alkhairplatform.runasp.net';

      // API Call
      await axios.put(`${baseUrl}/api/Users/profile`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      // Save to localStorage as ultimate fallback to survive refreshes if API is buggy
      // Use FileReader to store as base64 so it survives refreshes (blob urls die on refresh)
      const reader = new FileReader();
      reader.onloadend = () => {
         const base64data = reader.result;
         localStorage.setItem('uploadedAvatar', base64data);
         if (updateUser) {
             updateUser({ profileImage: base64data });
         }
      };
      reader.readAsDataURL(file);

      notify.success('تم تحديث الصورة بنجاح');
    } catch (error) {
      console.error('Error uploading image:', error);
      // Revert image preview on error
      setProfileImage(previousImage);
      URL.revokeObjectURL(objectUrl);
      notify.error('فشل في تحديث الصورة، يرجى المحاولة مرة أخرى');
    } finally {
      setIsUploading(false);
      // Reset input so the same file can be chosen again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingProfile(true);
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          console.error("No token found in local storage!");
          notify.error('عذراً، يجب تسجيل الدخول أولاً');
          window.location.href = '/login';
          return;
        }

        const baseUrl = import.meta.env.VITE_API_URL || 'https://alkhairplatform.runasp.net';
        
        // --- FALLBACK INITIALIZATION ---
        // Load data from localStorage immediately so the UI doesn't show "المستخدم" if the API fails
        let localUser = {};
        try {
           localUser = JSON.parse(localStorage.getItem('user') || '{}');
        } catch {
           localUser = {};
        }
        
        // Decode JWT to extract name if the backend doesn't send it in the JSON body
        let decodedName = null;
        let decodedToken = null;
        if (token) {
           try {
              const base64Url = token.split('.')[1];
              const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
              const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
                  return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
              }).join(''));
              decodedToken = JSON.parse(jsonPayload);
              console.log("Decoded Token:", decodedToken);
              
              decodedName = decodedToken.name || 
                            decodedToken.unique_name || 
                            decodedToken.given_name || 
                            decodedToken.FullName || 
                            decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
           } catch(e) {
              console.error("Error decoding token:", e);
           }
        }
        
        const defaultAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuBD5WyS6tIhFLVrbT9pqdLADFWucXrbco3FlV-I2fyub2Qpndyw6-BvTPbsQCq-7Xzb_F3dDdPbfD8V-KbsrxzAMo3-IB2cCA2NOtZuDZSl7Q5CKWjzWm5XHiLO2rlb5YIcpgKZkfvoJQI3CZFxEnt3Es-5Bc3FIX7bFcTr97i6jeCyyXrHEZdYwnKSqXOC80VuA0C0rGfWkPTt3_eU3RGtjpUdXo0AOcEDLSiD-XG0bgteb70igYWhFrEPXviog79Rs1h1RT3-zPyh";
        
        // Check registeredName from local storage as the ultimate fallback
        const registeredName = localStorage.getItem('registeredName');
        
        const localName = localUser.fullName || localUser.FullName || localUser.name || localUser.userName || decodedName || registeredName;
        if (localName) setFullName(localName);
        
        let localImage = localUser.profileImage || localUser.ProfileImage || localUser.profileImageUrl || localUser.profilePictureUrl || localUser.ProfilePictureUrl || localStorage.getItem('uploadedAvatar');
        if (localImage === "null" || localImage === "undefined") localImage = null;

        if (localImage) {
           if (localImage.startsWith('/')) localImage = `${baseUrl}${localImage}`;
           else if (!localImage.startsWith('http') && !localImage.startsWith('blob:') && !localImage.startsWith('data:')) localImage = `${baseUrl}/${localImage}`;
           setProfileImage(localImage);
        } else {
           setProfileImage(defaultAvatar);
        }
        
        // 1. Fetch exact profile using explicit GET request
        try {
          const profileRes = await axios.get(`${baseUrl}/api/Users/profile`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          const data = profileRes.data;
          console.log("Profile Data:", data);
          
          const payload = data.data || data;
          
          // API Name Extraction (Overrides local if exists)
          const fetchedName = payload.fullName || payload.FullName || payload.name || payload.firstName || payload.userName || registeredName;
          
          if (fetchedName) {
             setFullName(fetchedName);
          }
          
          // API Image Extraction (Overrides local if exists)
          // Backend serialises ApplicationUser.ProfilePictureUrl as `profilePictureUrl`
          // (camelCase global). Older code only checked `profileImage*` shapes.
          let fetchedImage = payload.profilePictureUrl || payload.ProfilePictureUrl || payload.profileImage || payload.ProfileImage || payload.profileImageUrl || payload.imageUrl || localStorage.getItem('uploadedAvatar');
          if (fetchedImage === "null" || fetchedImage === "undefined") fetchedImage = null;

          if (fetchedImage) {
             if (fetchedImage.startsWith('/')) fetchedImage = `${baseUrl}${fetchedImage}`;
             else if (!fetchedImage.startsWith('http') && !fetchedImage.startsWith('blob:') && !fetchedImage.startsWith('data:')) fetchedImage = `${baseUrl}/${fetchedImage}`;
             setProfileImage(fetchedImage);
          } else {
             setProfileImage(defaultAvatar);
          }
          
          // Sync with AuthContext to update the Sidebar instantly
          if (updateUser) {
             updateUser({
                fullName: fetchedName || localName,
                profileImage: fetchedImage || localImage
             });
          }
          
          // payload is also used implicitly by updateUser above; intentional no-op.
        } catch (profileError) {
          console.error('Error fetching user profile explicitly:', profileError);
          if (profileError?.response?.status === 401) {
             localStorage.removeItem('token');
             localStorage.removeItem('user');
             notify.error('الجلسة غير صالحة، يرجى تسجيل الدخول مرة أخرى');
             window.location.href = '/login';
          }
        }

        // 2. Fetch stats, history and the badge catalogue
        const [statsData, historyData, badgesData] = await Promise.all([
          gamificationService.getMyStats().catch(() => null),
          donationService.getHistory().catch(() => []),
          gamificationService.getMyBadges().catch(() => []),
        ]);

        setStats(statsData);
        setHistory(Array.isArray(historyData) ? historyData : []);
        setBadges(Array.isArray(badgesData) ? badgesData : []);
        
        if (statsData) {
          setPoints(statsData.points || 0);
          setLevel(statsData.level || 1);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setIsLoadingProfile(false);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading || isLoadingProfile) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <span className="text-on-surface-variant font-body-md text-sm">جاري تحميل بيانات الملف الشخصي...</span>
        </div>
      </div>
    );
  }

  const displayLevel = level || 1;
  const currentPoints = points || 0;
  const nextLevelPoints = stats?.nextLevelPoints || 1000;
  const progressPercent = Math.min((currentPoints / nextLevelPoints) * 100, 100);

  return (
    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">

      {/* SECTION 1: Profile & Progress (From Design 1) */}
      <section>
        <div className="bg-surface-container-lowest rounded-xl p-8 md:p-12 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.03)] border border-outline-variant/20 flex flex-col md:flex-row items-center md:items-start gap-8 relative overflow-hidden">
          {/* Decorative Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>

          <div className="relative z-10 shrink-0">
            <div className="relative inline-block">
              <img
                alt="Profile"
                className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-surface shadow-lg"
                src={profileImage}
              />
              <button 
                onClick={handleImageClick}
                disabled={isUploading}
                className={`absolute bottom-1 right-1 md:bottom-2 md:right-2 text-on-primary w-8 h-8 md:w-10 md:h-10 rounded-full shadow-md transition-colors duration-200 z-20 flex items-center justify-center cursor-pointer border-2 border-surface ${isUploading ? 'bg-outline-variant cursor-not-allowed' : 'bg-primary hover:bg-primary/90'}`}
                title="تعديل الصورة"
              >
                {isUploading ? (
                  <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span className="material-symbols-outlined text-sm md:text-base">edit</span>
                )}
              </button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageChange} 
              accept="image/png, image/jpeg, image/jpg" 
              className="hidden" 
            />
            <div className="absolute bottom-0 left-0 bg-primary text-on-primary px-3 py-1 rounded-full font-label-caps text-label-caps shadow-md transform translate-y-1/4 -translate-x-1/4 z-30">
              المستوى {displayLevel}
            </div>
          </div>

          <div className="flex-grow text-center md:text-right relative z-10 w-full">
            <h1 className="font-display-lg text-display-lg text-on-surface mb-2">{fullName || "المستخدم"}</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-6">عضو نشط</p>
            <div className="w-full max-w-2xl mx-auto md:mx-0">
              <div className="flex justify-between items-end mb-2">
                <span className="font-label-caps text-label-caps text-primary">التقدم للمستوى {displayLevel + 1}</span>
                <span className="font-label-caps text-label-caps text-on-surface-variant">{currentPoints} / {nextLevelPoints} نقطة</span>
              </div>
              <div className="h-3 w-full bg-surface-variant rounded-full overflow-hidden relative">
                <div className="h-full bg-gradient-to-l from-primary to-secondary rounded-full" style={{ width: `${progressPercent}%` }}></div>
              </div>
              <p className="font-body-md text-body-md text-outline mt-2 text-sm">استمر في العطاء لزيادة نقاطك ومستواك.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Achievements & Journey (Bento Grid from Design 1) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Left Column: Gallery of Badges */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-headline-md text-headline-md text-on-surface">معرض الأوسمة</h2>
            <span className="font-label-caps text-label-caps text-primary bg-primary/10 px-3 py-1 rounded-full">
              {badges.filter((b) => b.isUnlocked).length} / {badges.length} وسام
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            {(badges.length > 0 ? badges : []).map((b, idx) => {
              // Cycle through colour themes so adjacent badges stay visually distinct.
              const themes = [
                { color: 'bg-tertiary-container/20 text-tertiary', grad: 'from-tertiary-container/10' },
                { color: 'bg-primary-container/20 text-primary', grad: 'from-primary-container/10' },
                { color: 'bg-secondary-container/20 text-secondary', grad: 'from-secondary-container/10' },
              ];
              const theme = themes[idx % themes.length];
              return (
                <BadgeCard
                  key={b.id}
                  title={b.name}
                  desc={b.description}
                  icon={b.iconUrl || 'workspace_premium'}
                  color={theme.color}
                  grad={theme.grad}
                  locked={!b.isUnlocked}
                  threshold={b.requiredAmount}
                />
              );
            })}
            {badges.length === 0 && (
              <div className="col-span-2 sm:col-span-3 py-12 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-5xl opacity-40 mb-3 block">workspace_premium</span>
                <p className="font-body-md">لا توجد أوسمة متاحة حالياً.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Journey Timeline */}
        <div className="lg:col-span-5 flex flex-col">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-6">رحلة العطاء</h2>
          <div className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-outline-variant/10 flex-grow relative">
            <div className="absolute top-10 bottom-10 right-[3.25rem] w-px bg-outline-variant/30"></div>
            <div className="space-y-8 relative z-10">
              {history.length > 0 ? (
                history.slice(0, 3).map((item, index) => (
                  <TimelineItem
                    key={index}
                    date={item.date || item.createdAt ? new Date(item.date || item.createdAt).toLocaleDateString('ar-EG') : 'تاريخ غير متوفر'}
                    title={item.campaignName || item.title || 'مساهمة'}
                    desc={item.amount ? `تبرع بقيمة ${item.amount} ج.م` : (item.description || 'مساهمة في الخير')}
                    icon={item.amount ? "volunteer_activism" : "event"}
                    color="bg-primary text-on-primary"
                  />
                ))
              ) : (
                <div className="text-center py-8 text-on-surface-variant">لا توجد مساهمات سابقة حتى الآن.</div>
              )}
              <div className="flex gap-6 items-start opacity-70">
                <div className="w-10 h-10 rounded-full bg-surface-variant border border-outline-variant flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-surface-variant text-xl">flag</span>
                </div>
                <div>
                  <span className="font-label-caps text-label-caps text-outline mb-1 block">بداية الرحلة</span>
                  <h4 className="font-headline-sm text-headline-sm text-lg text-on-surface-variant mb-1">الانضمام للمنصة</h4>
                  <p className="font-body-md text-body-md text-outline text-sm">بدء مسيرة العطاء والتأثير الإيجابي.</p>
                </div>
              </div>
            </div>
            <button className="mt-8 w-full py-3 rounded-lg border border-outline-variant text-primary font-body-lg text-body-lg hover:bg-surface-variant/40 transition-colors duration-300">
              عرض السجل الكامل
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 3: Cinematic Banner (From Design 2, height reduced) */}

      {/* SECTION 4: Before & After (From Design 2) */}
      <section className="py-12 px-margin-desktop bg-surface-container-lowest rounded-3xl border border-outline-variant/10 soft-shadow">
        <div className="max-w-container-max mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display-lg text-display-lg text-primary mb-4">قبل وبعد العطاء</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl mx-auto">تأثير ملموس وواقع يتغير بفضل مساهماتكم الكريمة.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
            <ComparisonCard
              label="قبل"
              title="واقع بحاجة لدعم"
              image="https://lh3.googleusercontent.com/aida-public/AB6AXuCVrD8k211qa-pXGKYTwTgtHMTIiFSu3jtnCroogbAGYHOlV0sRo1g6-ygQSUh79dimrGT2wXT4hZ9NgOcJf8aftfNM4BrjzvEJhBPgwslbrLmAfHkZFcp16rfo2LBaDlJhyTDrs9NZEP3ODrVV8HIoRYjULTdaj-vNWxroTeeKWUVeh-nef01k06FqpFKsa0LLSDtk1gACOt2oiAb4h9cS2DFL8cXpP2q51t1pFN6a42cgEMN-ViCqWEEBwm8egW7azJjI8c_k74eV"
              grad="from-black/60"
            />
            <ComparisonCard
              label="بعد"
              title="مستقبل مشرق بالأمل"
              image="https://lh3.googleusercontent.com/aida-public/AB6AXuC6j-RnYzsf-fiB2J1pN474Fp-i9B9m7OrqQ5BSGbJ7i496Oyn7IxFJX8JjNQ5-D-E8RAOVFQVMnoWPcNO4lac6RRp4pQ1PK6CbAGGavLZVEsk3MKyoFoWV3ng_7I29pm9D6PbhDxYRMvxiSNTJV0N7CvrHgGJGkkw6UVP9XXytxDY-AWgA7AFmHpCnbPea7zmMi6tQqqkN-Zi4h2A-w61SJ3txlnYkzCACYFofAOIdWUOCBW1wq1j-vzp6QlL7rhpasF-WSyXC-Nwv"
              grad="from-primary/80"
              active={true}
            />
          </div>
        </div>
      </section>

      {/* SECTION 5: Testimonials (From Design 2) */}
      <section className="py-12 px-margin-desktop bg-surface-bright rounded-3xl border border-outline-variant/10">
        <div className="max-w-container-max mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display-lg text-display-lg text-primary mb-4">رسائل من القلب</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">كلمات تعكس عمق الأثر الإنساني لعطائكم.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <TestimonialCard
              quote="لم أكن أتخيل أن حياتي ستتغير بهذه السرعة، بفضل هذا المشروع، استطعت العودة للدراسة وبناء مستقبل أفضل."
              name="سارة أحمد"
              role="مستفيدة من المشروع التعليمي"
              image="https://lh3.googleusercontent.com/aida-public/AB6AXuABhoKEabkocq0X4LJC7ZxKSnM9rBBQLIUzOs2Op2dd4mGT8LATNG74IuEzIVm9W0DurEAvL0y1gmQ_EooptTaNCY7tNh8U2ewICt3Osx9P47Rtv1yDaD9h35RyqQUjTAqwRbo7ByiIOC60mClSEEjITmK44SzWPbSuXkNl-CI3IjJAkxBaFQlRp6-JEvG589B7KTFCLSqH2p9NRhwIOvK6ZYU7BAWJmtZv86FpBAPZp5WFPmcfnL7igAr8OKZnaxBbczSRjbwpEl2j"
            />
            <TestimonialCard
              quote="رؤية السعادة في عيون الأطفال عند افتتاح المركز الجديد كانت لحظة لا تُنسى. فخور بكوني جزءاً من هذا الأثر."
              name="خالد محمود"
              role="متطوع ميداني"
              image="https://lh3.googleusercontent.com/aida-public/AB6AXuCC0VQ137EK3KYdT7uhFF3R5xgkEsS1KM25G-GzMMCPFx9ebL_wwV3hGfPJpAGGDZUVsB8XvXP5Tvp8QE2vrfbdjxvRd2170c9BBZrIbb0E4NaZxn-KJaF5cnjGyt7tMvLdhhWd6rb0atXPDdo7NlPk5d2hm-uCv7qy6dn665RcM2ROxfcwHYnA-plWccK4qXMoPe0pyKtrbLISIovGZcRFHmjvYpG9_8a5pXXzJwYkuSOVOX05cpTsSLSeCz7cAIoJ65qbHZ_Mq0Q1"
            />
            <TestimonialCard
              quote="العطاء ليس مجرد أموال، بل هو منح الأمل لمن فقده. هذه المنصة وفرت لنا الشفافية والثقة لنساهم بكل طمأنينة."
              name="نورة العبدالله"
              role="متبرعة مستدامة"
              image="https://lh3.googleusercontent.com/aida-public/AB6AXuC9CEk-ykp-euk92dxRvO2oEvKW0XkXjWt-bosffKZzfF3AyOZr3MxXh1lZG2wnUbY47VkSp8L2HbbyW6YzvcdlP7bfP9Qtt_yP09ZeVxkpOBJ5ScGYfAPzogHMXDLSbjsZFg0ZeWojQLVbjDrAE6mr1isiylDnlcyusAeYkBKsArhHRpIJQ95-Lo76WZnnb6sXZl5js0yq4lq6_QJpFhzbs-HRDMscE0wx5nAi3wY3H4BpUgfDkzsw4RZkpAgdOkb5uRtKVOzU7ELu"
            />
          </div>
        </div>
      </section>

    </div>
  );
};

const BadgeCard = ({ title, desc, icon, color, grad, locked, threshold }) => {
  if (locked) {
    return (
      <div className="bg-surface/50 rounded-xl p-6 flex flex-col items-center justify-center text-center border border-dashed border-outline-variant/40 opacity-70 relative min-h-[180px]">
        <div className="w-16 h-16 rounded-full bg-surface-variant flex items-center justify-center mb-4 text-outline">
          <span className="material-symbols-outlined text-4xl">lock</span>
        </div>
        <h3 className="font-headline-sm text-headline-sm text-base mb-1 text-on-surface-variant">{title}</h3>
        <p className="font-body-md text-body-md text-xs text-outline mt-1">
          {threshold ? `يفتح عند ${threshold.toLocaleString('ar-EG')} جنيه تبرع` : desc}
        </p>
      </div>
    );
  }
  return (
    <div className="group bg-surface-container-lowest rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-outline-variant/10 hover:shadow-[0_10px_30px_-5px_rgba(0,0,0,0.05)] hover:-translate-y-1 transition-all duration-300 cursor-pointer relative overflow-hidden min-h-[180px]">
      <div className={`absolute inset-0 bg-gradient-to-br ${grad} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
      <div className={`w-16 h-16 rounded-full ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
        <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
      </div>
      <h3 className="font-headline-sm text-headline-sm text-base mb-1">{title}</h3>
      <p className="font-body-md text-body-md text-sm text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity duration-300 absolute bottom-4 px-2">{desc}</p>
    </div>
  );
};

const TimelineItem = ({ date, title, desc, icon, color }) => (
  <div className="flex gap-6 items-start">
    <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center shrink-0 shadow-md`}>
      <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
    </div>
    <div>
      <span className={`font-label-caps text-label-caps mb-1 block ${color.includes('primary') ? 'text-primary' : 'text-secondary'}`}>{date}</span>
      <h4 className="font-headline-sm text-headline-sm text-lg text-on-surface mb-1">{title}</h4>
      <p className="font-body-md text-body-md text-on-surface-variant text-sm">{desc}</p>
    </div>
  </div>
);

const ComparisonCard = ({ label, title, image, grad, active }) => (
  <div className="relative rounded-2xl overflow-hidden shadow-sm group">
    <img src={image} alt={title} className="w-full h-[400px] object-cover transition-transform duration-700 group-hover:scale-105" />
    <div className={`absolute bottom-0 inset-x-0 bg-gradient-to-t ${grad} to-transparent p-6`}>
      <span className={`font-label-caps text-label-caps ${active ? 'text-primary-fixed bg-primary/40' : 'text-white/90 bg-black/40'} px-3 py-1 rounded-full backdrop-blur-sm`}>{label}</span>
      <h3 className="font-headline-sm text-headline-sm text-white mt-2">{title}</h3>
    </div>
  </div>
);

const TestimonialCard = ({ quote, name, role, image }) => (
  <div className="bg-surface rounded-2xl p-8 shadow-sm border border-outline-variant/10 relative overflow-hidden group hover:-translate-y-2 transition-transform duration-500">
    <div className="absolute -top-4 -right-4 text-primary/10">
      <span className="material-symbols-outlined text-[100px]" style={{ fontVariationSettings: "'FILL' 1" }}>format_quote</span>
    </div>
    <p className="font-body-lg text-body-lg text-on-surface mb-8 relative z-10">"{quote}"</p>
    <div className="flex items-center gap-4">
      <img src={image} alt={name} className="w-14 h-14 rounded-full object-cover" />
      <div>
        <h4 className="font-headline-sm text-headline-sm text-on-surface">{name}</h4>
        <span className="font-body-md text-body-md text-on-surface-variant">{role}</span>
      </div>
    </div>
  </div>
);

export default UserHome;
