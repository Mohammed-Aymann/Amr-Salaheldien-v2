export type Language = 'en' | 'ar'

export const translations = {
  en: {
    // General
    "app.title": "Coach Amr",
    "btn.save": "Save",
    "btn.cancel": "Cancel",
    "btn.delete": "Delete",
    "btn.edit": "Edit",
    "loading": "Loading...",

    // Header / Footer
    "nav.home": "Home",
    "nav.features": "Features",
    "nav.plans": "Plans",
    "nav.about": "About",
    "nav.testimonials": "Testimonials",
    "nav.contact": "Contact",
    "nav.login": "Log In",
    "nav.dashboard": "Dashboard",

    // Auth
    "auth.login.title": "Welcome Back",
    "auth.login.subtitle": "Sign in to your account to continue your journey.",
    "auth.email": "Email Address",
    "auth.password": "Password",
    "auth.signin": "Sign In",
    "auth.no_account": "Don't have an account?",
    "auth.forgot_password": "Forgot Password?",
    "auth.forgot_desc": "Enter your email to receive a password reset link.",
    "auth.back_login": "Back to Login",
    "auth.send_reset": "Send Reset Link",
    "auth.update_password": "Update Password",
    "auth.update_password_desc": "Please enter your new password below.",
    "auth.new_password": "New Password",
    "auth.confirm_password": "Confirm Password",
    "auth.save_password": "Save Password",
    "auth.password_mismatch": "Passwords don't match!",
    "auth.signup_now": "Sign up now",
    "auth.register.title": "Create an Account",
    "auth.register.subtitle": "Join Elite Fitness and start your transformation",
    "auth.register.name": "Full Name",
    "auth.register.confirm": "Confirm",
    "auth.register.btn": "Create Account",
    "auth.register.has_account": "Already have an account?",
    "auth.register.login": "Log in",
    "auth.register.google": "Sign up with Google",
    "auth.login.google": "Continue with Google",
    "auth.or_email": "Or continue with email",

    // Dashboard Layout (Sidebar)
    "sidebar.admin.overview": "Overview",
    "sidebar.admin.clients": "Clients",
    "sidebar.admin.programs": "Programs",
    "sidebar.admin.diet": "Diet Builder",
    "sidebar.admin.exercises": "Exercises",
    "sidebar.admin.foods": "Food Library",
    "sidebar.client.overview": "Overview",
    "sidebar.client.workout": "Workout",
    "sidebar.client.diet": "Diet Plan",
    "sidebar.client.checkin": "Check-in",
    "sidebar.client.analytics": "Analytics",
    "sidebar.client.settings": "Settings",
    "sidebar.logout": "Logout",

    // Admin Overview
    "admin.overview.title": "Coach Dashboard",
    "admin.overview.subtitle": "Welcome back, Coach! Here's what's happening today.",
    "admin.overview.total_clients": "Total Clients",
    "admin.overview.active_programs": "Active Programs",
    "admin.overview.pending_checkins": "Pending Check-ins",
    "admin.overview.trend_clients": "+12% from last month",
    "admin.overview.trend_programs": "+3 new this week",
    "admin.overview.revenue": "Revenue",
    "admin.overview.trend_revenue": "Coming soon",
    "admin.overview.avg_progress": "Avg. Progress",
    "admin.overview.trend_progress": "Steady growth",
    "admin.overview.recent_activity": "Recent Activity",
    "admin.overview.charts_placeholder": "Charts coming soon...",
    "admin.overview.recent_clients": "Recent Clients",
    "admin.overview.no_clients": "No clients yet.",
    "admin.overview.unknown_user": "Unknown User",
    "sidebar.client_label": "Client",

    // Client Overview
    "client.overview.welcome": "Welcome Back,",
    "client.overview.level": "Level",
    "client.overview.next_checkin": "Next Check-in",
    "client.overview.progress_photo": "Progress Photo",
    "client.overview.upload_weekly": "Upload weekly photos",
    "client.overview.current_weight": "Current Weight",
    "client.overview.diet_streak": "Diet Streak",
    "client.overview.days": "Days",
    "client.overview.keep_fire": "Keep the fire burning!",
    "client.overview.today_workout": "Today's Workout",
    "client.overview.start_workout": "Start Workout",
    "client.overview.nutrition": "Nutrition Summary",
    "client.overview.macros": "Assigned Macro Targets",
    "client.overview.protein": "Protein",
    "client.overview.carbs": "Carbs",
    "client.overview.fats": "Fats",


    // Admin Clients List
    "admin.clients.title": "Clients",
    "admin.clients.subtitle": "Manage your subscribers and their progress.",
    "admin.clients.search": "Search clients...",
    "admin.clients.filter_goal": "Filter by goal",
    "admin.clients.filtered_by": "Filtered by:",
    "admin.clients.no_clients": "No clients found.",

    // Admin Client Profile
    "admin.profile.back": "Back to Clients",
    "admin.profile.delete": "Delete Client",
    "admin.profile.save": "Save Changes",
    "admin.profile.personal_info": "Personal Information",
    "admin.profile.fitness_data": "Fitness Data",
    "admin.profile.stats": "Stats & Progress",
    "admin.profile.program": "Assigned Program",

    // Admin Programs
    "admin.programs.title": "Training Programs",
    "admin.programs.subtitle": "Manage workout and diet plans for your clients.",
    "admin.programs.new_plan": "Assign New Plan",
    "admin.programs.workouts": "Workout Plans",
    "admin.programs.diets": "Diet Plans",

    // Client Workout
    "client.workout.title": "Your Workout Plan",
    "client.workout.subtitle": "Follow your assigned exercises carefully.",

    // Client Diet
    "client.diet.title": "Your Diet Plan",
    "client.diet.subtitle": "Stick to your macros and meal schedule.",
    "client.diet.print": "Print / Export",

    // Client CheckIn
    "client.checkin.title": "Check-ins",
    "client.checkin.subtitle": "Track your progress and update your coach.",
    "client.checkin.new": "New Check-in",
    "client.checkin.history": "History",

    // Client Progress
    "client.progress.title": "Your Progress",
    "client.progress.subtitle": "See how far you've come.",

    // Client Settings
    "client.settings.title": "Settings",
    "client.settings.subtitle": "Manage your account and preferences.",


    // Admin Clients List

    // Admin Client Profile

    // Admin Programs

    // Client Workout

    // Client Diet

    // Client CheckIn

    // Client Progress

    // Client Settings


    // Admin Program Builder
    "admin.builder.title": "Program Builder",
    "admin.builder.subtitle_client": "Designing custom program for",
    "admin.builder.subtitle_default": "Design a custom weekly workout routine.",
    "admin.builder.save": "Save Program",

    // Admin Diet Builder
    "admin.diet_builder.title": "Diet Builder",
    "admin.diet_builder.subtitle_client": "Creating custom diet plan for",
    "admin.diet_builder.subtitle_default": "Design a custom diet template.",
    "admin.diet_builder.save": "Save Diet Plan",

    // Admin Exercise Library
    "admin.exercises.title": "Exercise Library",
    "admin.exercises.add": "Add Exercise",

    // Client Onboarding
    "onboarding.title": "Welcome! Let's Get Started",
    "onboarding.subtitle": "Tell us about yourself so your coach can design the perfect plan.",


    // Admin Program Builder

    // Admin Diet Builder

    // Admin Exercise Library

    // Client Onboarding

    // Hero
    "hero.subtitle": "1:1 coaching by champion maker",
    "hero.title1": "Transform your",
    "hero.title2": "body",
    "hero.desc1": "Avoid all the",
    "hero.desc2": "pitfalls",
    "hero.cta_text": "Respect the",
    "hero.journey": "Journey",
    "hero.cta_sub": "— Join the Respectors",
    "hero.cta_sub2": "And get in ultimate shape",
    "hero.stat_clients": "Clients",
    "hero.stat_years": "Years Exp",
    "hero.follow": "Follow:",
    "hero.start_now": "Start Now",

    // Footer
    "footer.brand_desc": "NASM Certified Personal Trainer",
    "footer.brand_desc2": "Elite fitness coaching that transforms bodies and minds.",
    "footer.quick_links": "Quick Links",
    "footer.link.coach": "Meet Your Coach",
    "footer.link.plans": "Plans",
    "footer.link.transforms": "Transformations",
    "footer.link.refund": "Refund Policy",
    "footer.link.terms": "Terms & Conditions",
    "footer.contact_us": "Contact Us",
    "footer.your_name": "Your Name",
    "footer.your_email": "Your Email",
    "footer.your_message": "Your Message",
    "footer.send_whatsapp": "Send via WhatsApp",
    "footer.copyright": "Copyright",
    "footer.rights": "All rights reserved.",

    // Transformations
    "transformations.top_title": "Top",
    "transformations.top_title2": "Transformations",
    "transformations.title": "Real Results",
    "transformations.subtitle": "See what happens when you combine science, hard work, and the right coaching.",
    "transformations.before": "Before",
    "transformations.after": "After",
    "transformations.see_more": "See more on Instagram",

    // Features
    "features.title": "Why Choose",
    "features.title2": "Elite Coaching",
    "features.custom_plans": "Custom Plans",
    "features.custom_plans_desc": "Fully personalized workout and nutrition plans tailored to your goals.",
    "features.tracking": "Progress Tracking",
    "features.tracking_desc": "Weekly check-ins and body composition analysis to keep you on track.",
    "features.support": "24/7 Support",
    "features.support_desc": "Direct WhatsApp access for guidance, motivation, and accountability.",

    // How It Works
    "how.title": "How It",
    "how.title2": "Works",
    "how.step1.title": "Sign Up",
    "how.step1.desc": "Create your account and fill in your fitness profile.",
    "how.step2.title": "Get Your Plan",
    "how.step2.desc": "Receive a custom workout and diet plan from Coach Amr.",
    "how.step3.title": "Transform",
    "how.step3.desc": "Follow the plan, check in weekly, and watch your body change.",
    "how.step4.title": "Maintain",
    "how.step4.desc": "Learn healthy habits and sustain your new lifestyle forever.",

    // Plans
    "plans.title": "Choose Your",
    "plans.title2": "Plan",
    "plans.subtitle": "Pick the plan that fits your goals and budget.",
    "plans.silver": "Silver",
    "plans.gold": "Gold",
    "plans.premium": "Premium",
    "plans.duration": "2 Months",
    "plans.per_month": "EGP / month",
    "plans.most_popular": "Most Popular",
    "plans.get_started": "Get Started",
    "plans.feature.nutrition": "Customized nutrition plan",
    "plans.feature.videos": "Exercise tutorial videos",
    "plans.feature.ebook": "Fitness e-book",
    "plans.feature.checkin_month": "Monthly check-in",
    "plans.feature.followup_month": "Monthly follow-up",
    "plans.feature.checkin_14": "Check-in every 14 days",
    "plans.feature.followup_14": "Follow-up every 14 days",
    "plans.feature.followup_daily": "Daily follow-up",
    "plans.feature.video_analysis": "Video form analysis",
    "plans.feature.vip": "VIP priority support",
    "plans.modal.title": "Choose Payment Method",
    "plans.modal.instapay": "InstaPay",
    "plans.modal.instapay_desc": "Instant bank transfer via InstaPay",
    "plans.modal.fawry": "Fawry",
    "plans.modal.fawry_desc": "Pay via Fawry outlets or online",
    "plans.modal.whatsapp_note": "You will be redirected to WhatsApp to complete your payment.",

    // About
    "about.title": "Meet Your",
    "about.title2": "Coach",
    "about.heading1": "At",
    "about.heading2": "the",
    "about.heading3": "beginning",
    "about.heading4": "of my journey,",
    "about.heading5": "everything",
    "about.heading6": "was different!",
    "about.heading7": "Join me",
    "about.p1": "I'm Amr Salah El-Din, a NASM-certified personal trainer and nutrition specialist with years of experience transforming bodies and lives.",
    "about.p2": "My journey started from a passion for fitness that turned into a mission — to help others avoid the mistakes I made and fast-track their results.",
    "about.p3": "I believe in science-backed training, personalized nutrition, and unwavering accountability. No cookie-cutter programs here.",
    "about.p4": "Every client gets a plan designed specifically for their body, goals, and lifestyle. Because what works for one person doesn't work for another.",
    "about.p5_prefix": "I've helped over",
    "about.clients_count": "500+",
    "about.p5_suffix": "clients achieve their dream physique.",
    "about.know_more": "Get to know me more",

    // Features headings
    "features.heading1": "Committed",
    "features.heading2": "to",
    "features.heading3": "guide",
    "features.heading4": "you",
    "features.heading5": "through",
    "features.heading6": "your",
    "features.heading7": "journey",
    "features.support.title": "24/7 Support",
    "features.support.desc": "Direct WhatsApp access for guidance, motivation, and accountability.",
    "features.personalized.title": "Personalized Plans",
    "features.personalized.desc": "Fully customized workout and nutrition plans tailored to your unique goals.",
    "features.nutrition.title": "Nutrition Coaching",
    "features.nutrition.desc": "Science-based meal plans designed around your lifestyle and preferences.",

    // Sidebar extras
    "sidebar.coach_dashboard": "Coach Panel",
    "sidebar.my_dashboard": "My Dashboard",
    "sidebar.main_menu": "Main Menu",
    "sidebar.back_website": "Back to Website",
    "sidebar.notifications": "Notifications",
    "sidebar.mark_all_read": "Mark all as read",
    "sidebar.no_notifications": "No notifications yet",

    // FAQ
    "faq.title": "Questions you may have:",
    "faq.title2": "Questions",
    "faq.q1": "What to expect from online coaching?",
    "faq.a1": "Well, it differs according to your chosen plan. However, you expect:\n\n✅ A customized workout and/or nutrition plan to achieve your goals.\n✅ Weekly follow-up to track your progress.\n✅ E-books that guide you through your journey with extra information.\n✅ 24/7 support through WhatsApp",
    "faq.q2": "Is online coaching enough to achieve my goals?",
    "faq.a2": "+50 clients from around the universe achieved their goals by signing up for my plans and following my instructions. If they all did, you can do it too.\n\nIn simpler words: Yes, it's enough.",
    "faq.q3": "How can I make sure I work out in the right way?",
    "faq.a3": "You will receive guidance e-books and exclusive videos to give you the instructions and techniques you need to exercise without any harm caused and to achieve the most abnormal results in the ultimate natural way.",
    "faq.q4": "How will we track my progress?",
    "faq.a4": "Through WhatsApp. You will send me your photos/measurements and weight every 10 days. Accordingly, we will track your progress and adjust your plans to your current body needs.",
    "faq.q5": "How can I start?",
    "faq.a5": "✅ Choose your plan\n✅ Pay with preferred payment method\n✅ Direct Message Me on Instagram with screenshot",

    // Contact Page
    "contact.title1": "LET'S BUILD YOUR",
    "contact.title2": "PLAN",
    "contact.subtitle": "Tell me your goals, your schedule, and what's held you back. I'll reply within 24 hours with a personalized roadmap.",
    "contact.label.instagram": "Instagram",
    "contact.label.whatsapp": "WhatsApp",
    "contact.label.facebook": "Facebook",
    "contact.label.email": "Email",
    "contact.response_time": "Average response time: 2 hours",
    "contact.sent.title": "Message Sent!",
    "contact.sent.desc": "I'll get back to you within 24 hours.",
    "contact.form.name": "Your Name",
    "contact.form.name_ph": "John Doe",
    "contact.form.email": "Email Address",
    "contact.form.email_ph": "john@example.com",
    "contact.form.goal": "Primary Goal",
    "contact.form.goal_ph": "Select your goal",
    "contact.form.goal.fat_loss": "Fat Loss",
    "contact.form.goal.muscle": "Muscle Gain",
    "contact.form.goal.comp": "Competition Prep",
    "contact.form.goal.general": "General Fitness",
    "contact.form.message": "Your Message",
    "contact.form.message_ph": "Tell me about your goals, current routine, and what's holding you back...",
    "contact.form.submit": "Request My Plan",

    // 404 Page
    "404.title": "404 - Page Not Found",
    "404.desc": "Oops! The page you are looking for doesn't exist or has been moved.",
    "404.button": "Back to Home",

    // Client Progress
    "progress.title": "Your Progress Analytics",
    "progress.subtitle": "Track your weight progression and workout consistency over time.",

    // Progress Charts
    "charts.weight_title": "Weight Progression",
    "charts.weight_desc": "Your body weight changes over time based on check-ins.",
    "charts.weight_empty": "Not enough check-in data to display a chart.",
    "charts.volume_title": "Training Volume",
    "charts.volume_desc": "Total volume lifted per day (Reps × Weight).",
    "charts.volume_empty": "No workout logs recorded yet.",

    // Client Overview additions
    "client.overview.checkin_reminder_title": "Time to Check-in!",
    "client.overview.checkin_reminder_msg": "It's been a while since your last check-in. Update your progress now!",
    "client.overview.athlete": "Athlete",
    "kg": "kg",
    "na": "N/A",
    "client.overview.weight_from_start": "from start",
    "client.overview.weight_change": "change",
    "client.overview.routine": "Routine",
    "client.overview.rest_day": "Rest Day",
    "client.overview.no_exercises": "No exercises scheduled for today.",
    "client.overview.recover_well": "Recover well and stay hydrated!",
    "client.overview.more_exercises": "more exercises",
    "client.overview.no_diet": "No active diet plan assigned yet.",
    "client.overview.daily_target": "Daily Target",
    "kcal": "KCAL",
    "client.overview.calc_calories": "Calculate My Calories",
    "kcal_day": "KCAL / DAY",

    // Days
    "day.sunday": "Sunday",
    "day.monday": "Monday",
    "day.tuesday": "Tuesday",
    "day.wednesday": "Wednesday",
    "day.thursday": "Thursday",
    "day.friday": "Friday",
    "day.saturday": "Saturday",

    // Quotes
    "quote.1": "The only bad workout is the one that didn't happen.",
    "quote.2": "Sweat is magic. Cover yourself in it daily to grant your wishes.",
    "quote.3": "Don't stop when you're tired. Stop when you're done.",
    "quote.4": "Push yourself, because no one else is going to do it for you.",

    // Pending Approval
    "pending.title": "Application Pending",
    "pending.subtitle": "Your application has been received and is currently being reviewed by Coach Amr.",
    "pending.desc": "You'll receive a notification here once your account is approved. In the meantime, you can reach out to the coach directly on WhatsApp.",
    "pending.contact": "Contact Coach on WhatsApp",

    // Admin Overview - Subscription Management
    "admin.overview.pending_apps": "Pending Applications",
    "admin.overview.pending_apps_desc": "These clients have signed up and are waiting for your approval.",
    "admin.overview.approve": "Approve",
    "admin.overview.no_phone": "No phone",
    "admin.overview.active_free_trials": "Active Free Trials",
    "admin.overview.est_revenue": "Est. Monthly Revenue",
    "admin.overview.active_trials": "Currently Active Trials",
    "admin.overview.expiring_soon": "Subscriptions Expiring Soon",
    "admin.overview.expiring_desc": "Clients whose subscriptions will end in the next 7 days.",
    "admin.overview.no_expiring": "No subscriptions expiring soon.",
    "admin.overview.active_clients": "Active Clients",
    "admin.overview.view_profile": "View Profile",
    "admin.overview.plan_label": "Plan",

    // Approval Dialog
    "approval.title": "Approve Application",
    "approval.desc": "Select the subscription plan for",
    "approval.plan_label": "Subscription Plan",
    "approval.select_plan": "Select plan",
    "approval.free_trial": "Free Trial",
    "approval.free_desc": "1 Month Free",
    "approval.activate": "Activate Account",
    "approval.confirm_reject": "Are you sure you want to reject and delete this application?",
    "approval.approved": "Client approved successfully!",
    "approval.rejected": "Client rejected.",
    "approval.fail_approve": "Failed to approve client",
    "approval.fail_reject": "Failed to reject client.",
    "approval.notif_title": "🎉 Account Activated!",
    "approval.notif_msg_prefix": "Your account has been activated on the",
    "approval.notif_msg_suffix": "plan. Welcome aboard!",

    // Account Inactive
    "inactive.title": "Subscription Inactive",
    "inactive.subtitle": "Your subscription has ended or your account is currently inactive.",
    "inactive.desc": "To continue your fitness journey and access your personalized plans, please contact Coach Amr to renew your subscription.",
    "inactive.contact": "Renew via WhatsApp"
  },
  ar: {
    // General
    "app.title": "كابتن عمرو",
    "btn.save": "حفظ",
    "btn.cancel": "إلغاء",
    "btn.delete": "حذف",
    "btn.edit": "تعديل",
    "loading": "جاري التحميل...",

    // Header / Footer
    "nav.home": "الرئيسية",
    "nav.features": "المميزات",
    "nav.plans": "الباقات",
    "nav.about": "عن الكابتن",
    "nav.testimonials": "الآراء",
    "nav.contact": "اتصل بنا",
    "nav.login": "تسجيل الدخول",
    "nav.dashboard": "لوحة التحكم",

    // Auth
    "auth.login.title": "مرحباً بعودتك",
    "auth.login.subtitle": "قم بتسجيل الدخول لمتابعة رحلتك.",
    "auth.email": "البريد الإلكتروني",
    "auth.password": "كلمة المرور",
    "auth.signin": "تسجيل الدخول",
    "auth.no_account": "ليس لديك حساب؟",
    "auth.forgot_password": "نسيت كلمة المرور؟",
    "auth.forgot_desc": "أدخل بريدك الإلكتروني لاستلام رابط إعادة تعيين كلمة المرور.",
    "auth.back_login": "العودة لتسجيل الدخول",
    "auth.send_reset": "إرسال رابط إعادة التعيين",
    "auth.update_password": "تحديث كلمة المرور",
    "auth.update_password_desc": "الرجاء إدخال كلمة المرور الجديدة أدناه.",
    "auth.new_password": "كلمة المرور الجديدة",
    "auth.confirm_password": "تأكيد كلمة المرور",
    "auth.save_password": "حفظ كلمة المرور",
    "auth.password_mismatch": "كلمات المرور غير متطابقة",
    "auth.signup_now": "سجل الآن",
    "auth.register.title": "إنشاء حساب",
    "auth.register.subtitle": "انضم لفريق التدريب وابدأ التحول",
    "auth.register.name": "الاسم الكامل",
    "auth.register.confirm": "تأكيد",
    "auth.register.btn": "إنشاء الحساب",
    "auth.register.has_account": "لديك حساب بالفعل؟",
    "auth.register.login": "تسجيل الدخول",
    "auth.register.google": "التسجيل بحساب Google",
    "auth.login.google": "المتابعة بحساب Google",
    "auth.or_email": "أو عبر البريد الإلكتروني",
    "auth.passwords_mismatch": "كلمات المرور غير متطابقة!",

    // Dashboard Layout (Sidebar)
    "sidebar.admin.overview": "الرئيسية",
    "sidebar.admin.clients": "العملاء",
    "sidebar.admin.programs": "برامج التدريب",
    "sidebar.admin.diet": "الأنظمة الغذائية",
    "sidebar.admin.exercises": "مكتبة التمارين",
    "sidebar.admin.foods": "مكتبة الأطعمة",
    "sidebar.client.overview": "الرئيسية",
    "sidebar.client.workout": "التمارين",
    "sidebar.client.diet": "النظام الغذائي",
    "sidebar.client.checkin": "المتابعة",
    "sidebar.client.analytics": "التحليلات",
    "sidebar.client.settings": "الإعدادات",
    "sidebar.logout": "تسجيل الخروج",

    // Admin Overview
    "admin.overview.title": "لوحة تحكم الكابتن",
    "admin.overview.subtitle": "مرحباً كابتن! إليك ملخص اليوم.",
    "admin.overview.total_clients": "إجمالي العملاء",
    "admin.overview.active_programs": "البرامج النشطة",
    "admin.overview.pending_checkins": "متابعات معلقة",
    "admin.overview.trend_clients": "+12% عن الشهر الماضي",
    "admin.overview.trend_programs": "+3 جديدة هذا الأسبوع",
    "admin.overview.revenue": "الإيرادات",
    "admin.overview.trend_revenue": "قريباً",
    "admin.overview.avg_progress": "متوسط التقدم",
    "admin.overview.trend_progress": "نمو مستقر",
    "admin.overview.recent_activity": "النشاط الأخير",
    "admin.overview.charts_placeholder": "الرسوم البيانية قريباً...",
    "admin.overview.recent_clients": "العملاء الأخيرون",
    "admin.overview.no_clients": "لا يوجد عملاء بعد.",
    "admin.overview.unknown_user": "مستخدم غير معروف",
    "sidebar.client_label": "عميل",

    // Client Overview
    "client.overview.welcome": "مرحباً بعودتك،",
    "client.overview.level": "المستوى",
    "client.overview.next_checkin": "المتابعة القادمة",
    "client.overview.progress_photo": "صور التطور",
    "client.overview.upload_weekly": "ارفع صورك أسبوعياً",
    "client.overview.current_weight": "الوزن الحالي",
    "client.overview.diet_streak": "الالتزام بالدايت",
    "client.overview.days": "أيام",
    "client.overview.keep_fire": "استمر يا بطل!",
    "client.overview.today_workout": "تمرين اليوم",
    "client.overview.start_workout": "ابدأ التمرين",
    "client.overview.nutrition": "ملخص التغذية",
    "client.overview.macros": "الأهداف الغذائية",
    "client.overview.protein": "بروتين",
    "client.overview.carbs": "كارب",
    "client.overview.fats": "دهون",

    // Hero
    "hero.subtitle": "تدريب شخصي من صانع الأبطال",
    "hero.title1": "غيّر شكل",
    "hero.title2": "جسمك",
    "hero.desc1": "تجنب كل",
    "hero.desc2": "الأخطاء",
    "hero.cta_text": "احترم",
    "hero.journey": "الرحلة",
    "hero.cta_sub": "— انضم للمحترمين",
    "hero.cta_sub2": "وابني جسمك المثالي",
    "hero.stat_clients": "عميل",
    "hero.stat_years": "سنين خبرة",
    "hero.follow": "تابعنا:",
    "hero.start_now": "ابدأ الآن",

    // Footer
    "footer.brand_desc": "مدرب لياقة بدنية معتمد NASM",
    "footer.brand_desc2": "تدريب احترافي لتغيير الجسم والعقل.",
    "footer.quick_links": "روابط سريعة",
    "footer.link.coach": "تعرّف على الكابتن",
    "footer.link.plans": "الباقات",
    "footer.link.transforms": "التحولات",
    "footer.link.refund": "سياسة الاسترداد",
    "footer.link.terms": "الشروط والأحكام",
    "footer.contact_us": "تواصل معنا",
    "footer.your_name": "اسمك",
    "footer.your_email": "بريدك الإلكتروني",
    "footer.your_message": "رسالتك",
    "footer.send_whatsapp": "إرسال عبر واتساب",
    "footer.copyright": "حقوق النشر",
    "footer.rights": "جميع الحقوق محفوظة.",

    // Transformations
    "transformations.top_title": "أفضل",
    "transformations.top_title2": "التحولات",
    "transformations.title": "نتائج حقيقية",
    "transformations.subtitle": "شاهد ماذا يحدث عندما تجمع بين العلم، والعمل الجاد، والتدريب الصحيح.",
    "transformations.before": "قبل",
    "transformations.after": "بعد",
    "transformations.see_more": "شاهد المزيد على انستجرام",

    // Features
    "features.title": "لماذا تختار",
    "features.title2": "التدريب الاحترافي",
    "features.custom_plans": "خطط مخصصة",
    "features.custom_plans_desc": "تمارين وأنظمة غذائية مصممة خصيصاً لأهدافك.",
    "features.tracking": "متابعة التقدم",
    "features.tracking_desc": "متابعة أسبوعية لتحليل تطور جسمك خطوة بخطوة.",
    "features.support": "دعم متواصل",
    "features.support_desc": "تواصل مباشر عبر واتساب للإرشاد والتحفيز.",

    // How It Works
    "how.title": "كيف",
    "how.title2": "يعمل",
    "how.step1.title": "سجّل حسابك",
    "how.step1.desc": "أنشئ حسابك واملأ بياناتك الرياضية.",
    "how.step2.title": "استلم خطتك",
    "how.step2.desc": "احصل على تمارين ودايت مخصص من الكابتن.",
    "how.step3.title": "ابدأ التحول",
    "how.step3.desc": "التزم بالخطة، تابع أسبوعياً، وشاهد جسمك يتغير.",
    "how.step4.title": "الاستمرارية",
    "how.step4.desc": "تعلم عادات صحية جديدة وحافظ على أسلوب حياتك للأبد.",

    // Plans
    "plans.title": "اختر",
    "plans.title2": "باقتك",
    "plans.subtitle": "اختر الباقة المناسبة لأهدافك وميزانيتك.",
    "plans.silver": "الفضية",
    "plans.gold": "الذهبية",
    "plans.premium": "البريميوم",
    "plans.duration": "شهرين",
    "plans.per_month": "جنيه / شهر",
    "plans.most_popular": "الأكثر شعبية",
    "plans.get_started": "ابدأ الآن",
    "plans.feature.nutrition": "نظام غذائي مخصص",
    "plans.feature.videos": "فيديوهات شرح التمارين",
    "plans.feature.ebook": "كتاب لياقة إلكتروني",
    "plans.feature.checkin_month": "متابعة شهرية",
    "plans.feature.followup_month": "متابعة شهرية",
    "plans.feature.checkin_14": "متابعة كل 14 يوم",
    "plans.feature.followup_14": "متابعة كل 14 يوم",
    "plans.feature.followup_daily": "متابعة يومية",
    "plans.feature.video_analysis": "تحليل فيديو الأداء",
    "plans.feature.vip": "دعم VIP أولوية",
    "plans.modal.title": "اختر طريقة الدفع",
    "plans.modal.instapay": "إنستاباي",
    "plans.modal.instapay_desc": "تحويل بنكي فوري عبر إنستاباي",
    "plans.modal.fawry": "فوري",
    "plans.modal.fawry_desc": "ادفع عبر منافذ فوري أو أونلاين",
    "plans.modal.whatsapp_note": "سيتم تحويلك إلى واتساب لإتمام عملية الدفع.",

    // About
    "about.title": "تعرّف على",
    "about.title2": "الكابتن",
    "about.heading1": "في",
    "about.heading2": "بداية",
    "about.heading3": "رحلتي،",
    "about.heading4": "كان",
    "about.heading5": "كل شيء",
    "about.heading6": "مختلفاً!",
    "about.heading7": "انضم إلي",
    "about.p1": "أنا عمرو صلاح الدين، مدرب لياقة بدنية معتمد من NASM وأخصائي تغذية بخبرة سنوات في تحويل الأجسام والحياة.",
    "about.p2": "رحلتي بدأت من شغف بالرياضة تحول لمهمة — مساعدة الآخرين يتجنبوا الأخطاء اللي أنا عملتها ويوصلوا لنتائج أسرع.",
    "about.p3": "أنا بؤمن بالتدريب المبني على العلم، التغذية المخصصة، والمتابعة المستمرة. مفيش برامج جاهزة هنا.",
    "about.p4": "كل عميل بياخد خطة مصممة خصيصاً لجسمه وأهدافه ونمط حياته. لأن اللي بيشتغل مع حد مش لازم يشتغل مع التاني.",
    "about.p5_prefix": "ساعدت أكتر من",
    "about.clients_count": "+500",
    "about.p5_suffix": "عميل يوصلوا لجسمهم المثالي.",
    "about.know_more": "اعرف أكتر عني",

    // Features headings
    "features.heading1": "ملتزم",
    "features.heading2": "تماماً",
    "features.heading3": "بتوجيهك",
    "features.heading4": "وإرشادك",
    "features.heading5": "خلال",
    "features.heading6": "كل خطوة في",
    "features.heading7": "رحلتك",
    "features.support.title": "دعم متواصل",
    "features.support.desc": "تواصل مباشر عبر واتساب للإرشاد والتحفيز والمتابعة.",
    "features.personalized.title": "خطط مخصصة",
    "features.personalized.desc": "تمارين وأنظمة غذائية مصممة خصيصاً لأهدافك الفريدة.",
    "features.nutrition.title": "تدريب تغذية",
    "features.nutrition.desc": "خطط وجبات مبنية على العلم ومصممة حسب نمط حياتك وتفضيلاتك.",

    // Sidebar extras
    "sidebar.coach_dashboard": "لوحة الكابتن",
    "sidebar.my_dashboard": "لوحتي",
    "sidebar.main_menu": "القائمة الرئيسية",
    "sidebar.back_website": "العودة للموقع",
    "sidebar.notifications": "الإشعارات",
    "sidebar.mark_all_read": "تحديد الكل كمقروء",
    "sidebar.no_notifications": "لا توجد إشعارات بعد",

    // FAQ
    "faq.title": "الأسئلة",
    "faq.title2": "الشائعة",
    "faq.q1": "ماذا تتوقع من التدريب الأونلاين؟",
    "faq.a1": "يختلف الأمر حسب الباقة التي تختارها. لكن بشكل عام يمكنك توقع:\n\n✅ خطة تدريب وتغذية مخصصة لتحقيق أهدافك.\n✅ متابعة أسبوعية لتتبع تقدمك.\n✅ كتب إلكترونية لإرشادك خلال رحلتك بمعلومات إضافية.\n✅ دعم على مدار الساعة عبر واتساب",
    "faq.q2": "هل التدريب الأونلاين كافٍ لتحقيق أهدافي؟",
    "faq.a2": "أكثر من 50 عميل من جميع أنحاء العالم حققوا أهدافهم من خلال الاشتراك في برامجي واتباع تعليماتي. إذا استطاعوا جميعًا فعل ذلك، يمكنك أنت أيضًا.\n\nببساطة: نعم، إنه كافٍ.",
    "faq.q3": "كيف يمكنني التأكد من أداء التمارين بطريقة صحيحة؟",
    "faq.a3": "ستحصل على كتب إلكترونية إرشادية ومقاطع فيديو حصرية توفر لك التعليمات والتقنيات اللازمة للتمرين دون التسبب في أي ضرر ولتحقيق نتائج غير مسبوقة بطريقة طبيعية تمامًا.",
    "faq.q4": "كيف سيتم تتبع تقدمي؟",
    "faq.a4": "عبر واتساب. سترسل لي صورك/قياساتك ووزنك كل 10 أيام. بناءً على ذلك، سنتتبع تقدمك ونعدل خططك لتناسب احتياجات جسمك الحالية.",
    "faq.q5": "كيف أبدأ؟",
    "faq.a5": "✅ اختر باقتك\n✅ ادفع باستخدام طريقة الدفع المفضلة لديك\n✅ أرسل لي رسالة مباشرة على انستجرام مع لقطة شاشة",

    // Contact Page
    "contact.title1": "خلينا نبني",
    "contact.title2": "خطتك",
    "contact.subtitle": "شاركني أهدافك، جدولك، والتحديات اللي بتواجهك. هرد عليك خلال 24 ساعة بخطة مخصصة ليك.",
    "contact.label.instagram": "انستجرام",
    "contact.label.whatsapp": "واتساب",
    "contact.label.facebook": "فيسبوك",
    "contact.label.email": "إيميل",
    "contact.response_time": "متوسط وقت الرد: ساعتين",
    "contact.sent.title": "تم إرسال رسالتك!",
    "contact.sent.desc": "هرد عليك خلال 24 ساعة.",
    "contact.form.name": "اسمك",
    "contact.form.name_ph": "أحمد محمد",
    "contact.form.email": "البريد الإلكتروني",
    "contact.form.email_ph": "ahmed@example.com",
    "contact.form.goal": "هدفك الأساسي",
    "contact.form.goal_ph": "اختر هدفك",
    "contact.form.goal.fat_loss": "خسارة الدهون",
    "contact.form.goal.muscle": "بناء العضلات",
    "contact.form.goal.comp": "تجهيز للبطولات",
    "contact.form.goal.general": "لياقة عامة",
    "contact.form.message": "رسالتك",
    "contact.form.message_ph": "احكيلي عن أهدافك ونظامك الحالي وإيه اللي موقفك...",
    "contact.form.submit": "اطلب خطتي",

    // 404 Page
    "404.title": "404 - الصفحة غير موجودة",
    "404.desc": "عذراً! الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
    "404.button": "العودة للرئيسية",

    // Client Progress
    "progress.title": "تحليلات تقدمك",
    "progress.subtitle": "تابع تطور وزنك والتزامك بالتمارين على مدار الوقت.",

    // Progress Charts
    "charts.weight_title": "تطور الوزن",
    "charts.weight_desc": "تغيّر وزنك على مدار الوقت بناءً على المتابعات.",
    "charts.weight_empty": "لا توجد بيانات كافية لعرض الرسم البياني.",
    "charts.volume_title": "حجم التدريب",
    "charts.volume_desc": "إجمالي الحجم التدريبي يومياً (العدادات × الوزن).",
    "charts.volume_empty": "لم يتم تسجيل أي تمارين بعد.",

    // Client Overview additions
    "client.overview.checkin_reminder_title": "وقت المتابعة!",
    "client.overview.checkin_reminder_msg": "مر وقت على آخر متابعة لك. حدّث تطورك الآن!",
    "client.overview.athlete": "يا بطل",
    "kg": "كجم",
    "na": "غير متاح",
    "client.overview.weight_from_start": "من البداية",
    "client.overview.weight_change": "تغيير",
    "client.overview.routine": "روتين",
    "client.overview.rest_day": "يوم راحة",
    "client.overview.no_exercises": "لا توجد تمارين محددة لليوم.",
    "client.overview.recover_well": "تعافى جيداً وحافظ على رطوبة جسمك!",
    "client.overview.more_exercises": "تمارين إضافية",
    "client.overview.no_diet": "لم يتم تحديد نظام غذائي بعد.",
    "client.overview.daily_target": "الهدف اليومي",
    "kcal": "سعرة",
    "client.overview.calc_calories": "احسب سعراتي",
    "kcal_day": "سعرة / يوم",

    // Days
    "day.sunday": "الأحد",
    "day.monday": "الإثنين",
    "day.tuesday": "الثلاثاء",
    "day.wednesday": "الأربعاء",
    "day.thursday": "الخميس",
    "day.friday": "الجمعة",
    "day.saturday": "السبت",

    // Quotes
    "quote.1": "التمرين السيء الوحيد هو الذي لم تقم به.",
    "quote.2": "العرق هو السحر. اغمر نفسك به يومياً لتحقق أمانيك.",
    "quote.3": "لا تتوقف عندما تتعب. توقف عندما تنتهي.",
    "quote.4": "ادفع نفسك للنجاح، لأنه لا أحد سيفعل ذلك نيابة عنك.",

    // Pending Approval
    "pending.title": "طلبك قيد المراجعة",
    "pending.subtitle": "تم استلام طلبك وهو حالياً قيد المراجعة من قبل الكابتن عمرو.",
    "pending.desc": "ستتلقى إشعاراً هنا بمجرد الموافقة على حسابك. في هذه الأثناء، يمكنك التواصل مع الكابتن مباشرة عبر الواتساب.",
    "pending.contact": "تواصل مع الكابتن على واتساب",

    // Admin Overview - Subscription Management
    "admin.overview.pending_apps": "الطلبات المعلقة",
    "admin.overview.pending_apps_desc": "هؤلاء العملاء سجلوا وينتظرون موافقتك.",
    "admin.overview.approve": "موافقة",
    "admin.overview.no_phone": "لا يوجد رقم",
    "admin.overview.active_free_trials": "التجارب المجانية النشطة",
    "admin.overview.est_revenue": "الإيرادات الشهرية المتوقعة",
    "admin.overview.active_trials": "التجارب النشطة حالياً",
    "admin.overview.expiring_soon": "اشتراكات تنتهي قريباً",
    "admin.overview.expiring_desc": "العملاء اللي اشتراكاتهم هتنتهي خلال 7 أيام.",
    "admin.overview.no_expiring": "لا توجد اشتراكات تنتهي قريباً.",
    "admin.overview.active_clients": "العملاء النشطين",
    "admin.overview.view_profile": "عرض الملف",
    "admin.overview.plan_label": "باقة",

    // Approval Dialog
    "approval.title": "الموافقة على الطلب",
    "approval.desc": "اختر باقة الاشتراك لـ",
    "approval.plan_label": "باقة الاشتراك",
    "approval.select_plan": "اختر الباقة",
    "approval.free_trial": "تجربة مجانية",
    "approval.free_desc": "شهر مجاني",
    "approval.activate": "تفعيل الحساب",
    "approval.confirm_reject": "هل أنت متأكد من رفض وحذف هذا الطلب؟",
    "approval.approved": "تم تفعيل العميل بنجاح!",
    "approval.rejected": "تم رفض العميل.",
    "approval.fail_approve": "فشل في تفعيل العميل",
    "approval.fail_reject": "فشل في رفض العميل.",
    "approval.notif_title": "🎉 تم تفعيل حسابك!",
    "approval.notif_msg_prefix": "تم تفعيل حسابك على باقة",
    "approval.notif_msg_suffix": ". أهلاً بيك!",

    // Account Inactive
    "inactive.title": "الاشتراك غير فعال",
    "inactive.subtitle": "انتهى اشتراكك أو حسابك غير فعال حالياً.",
    "inactive.desc": "لمتابعة رحلتك والوصول إلى خططك المخصصة، يرجى التواصل مع كابتن عمرو لتجديد اشتراكك.",
    "inactive.contact": "تجديد عبر واتساب"
  }
}

export const DAY_KEYS: Record<string, TranslationKey> = {
  "Sunday": "day.sunday",
  "Monday": "day.monday",
  "Tuesday": "day.tuesday",
  "Wednesday": "day.wednesday",
  "Thursday": "day.thursday",
  "Friday": "day.friday",
  "Saturday": "day.saturday"
};

export const QUOTE_KEYS: TranslationKey[] = [
  "quote.1",
  "quote.2",
  "quote.3",
  "quote.4"
];

export type TranslationKey = keyof typeof translations.en | (string & {});
