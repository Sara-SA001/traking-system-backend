# 📖 Postman Collections Guide

## 📁 الملفات المتاحة

### 1. **postman_collection_complete.json** ✅

أفضل ملف للبدء - يحتوي على جميع الـ endpoints الأساسية

**يحتوي على:**

- 🔐 المصادقة (Register, Login)
- 📚 المقررات (Courses)
- 🎓 الأقسام (Sections)
- 👨‍🎓 الطلاب (Students)
- 👨‍🏫 المعلمين (Teachers)
- 📝 التسجيلات (Enrollments)
- ✅ الحضور (Attendance)
- ⚙️ الإعدادات (Settings)
- 👥 المستخدمين (Users)

**الاستخدام:**

```
1. افتح Postman
2. اضغط Import
3. اختر postman_collection_complete.json
4. ابدأ الاختبار!
```

---

### 2. **postman_collection_advanced_tests.json** 🔬

مجموعة متقدمة تحتوي على Test Scripts للتحقق من الاستجابات

**المميزات:**

- ✅ اختبارات تلقائية للاستجابات
- 💾 حفظ تلقائي للمتغيرات (Tokens, IDs)
- 🔍 التحقق من صيغة البيانات
- ⚠️ اختبارات للأخطاء الشائعة

**الاستخدام:**

```
1. استخدم هذه المجموعة بعد المجموعة الأولى
2. تشغيل الطلبات بالترتيب المحدد
3. كل اختبار يحفظ النتائج تلقائياً
4. عرض تقرير النتائج في Runner
```

---

### 3. **POSTMAN_GUIDE_AR.md** 📚

دليل شامل باللغة العربية

**يشمل:**

- 🚀 البدء السريع
- 📊 تسلسل الاختبار الموصى به
- 🔑 أمثلة على حفظ المتغيرات
- 🔐 ملاحظات الأمان
- ⚠️ مشاكل شائعة وحلولها
- 💡 نصائح إضافية

**الاستخدام:**

```
اقرأ الدليل بعناية قبل البدء!
```

---

### 4. **postman_collection_original.json**

الملف الأصلي من المشروع

---

## 🎯 تسلسل العمل الموصى به

### المرحلة الأولى: الإعداد

```
1. اقرأ POSTMAN_GUIDE_AR.md
2. استيراد postman_collection_complete.json
3. تحديث baseUrl إذا لزم الأمر (localhost:3001)
```

### المرحلة الثانية: الاختبار الأساسي

```
1. Register Admin
2. Login Admin → احفظ adminToken
3. Create Course → احفظ courseId
4. Create Section → احفظ sectionId
5. Create Student → احفظ studentId
6. Create Enrollment
7. Mark Attendance
```

### المرحلة الثالثة: الاختبار المتقدم

```
1. استيراد postman_collection_advanced_tests.json
2. تشغيل جميع الطلبات بالترتيب
3. مراجعة النتائج والاختبارات
4. التحقق من جميع Test Cases
```

---

## 🔑 أهم النقاط

### ✅ متغيرات مهمة

```
{{baseUrl}}        → رابط الـ API (http://localhost:3001)
{{adminToken}}     → توكن المسؤول
{{teacherToken}}   → توكن المعلم
{{studentToken}}   → توكن الطالب
{{courseId}}       → معرف المقرر
{{sectionId}}      → معرف القسم
{{studentId}}      → معرف الطالب
```

### 🔐 Authorization

**جميع الطلبات تحتاج على:**

```
Header: Authorization
Value:  Bearer {{adminToken}}
```

### 📊 الصلاحيات

```
ADMIN   → إنشاء/تحديث/حذف المقررات والأقسام
TEACHER → تسجيل الحضور فقط
STUDENT → عرض البيانات فقط
```

---

## 🚀 الاستخدام السريع

### للمبتدئين:

```
1. استيراد postman_collection_complete.json فقط
2. تشغيل الطلبات يدوياً واحداً تلو الآخر
3. مراجعة الاستجابات والبيانات
```

### للمتقدمين:

```
1. استيراد كلا المجموعتين
2. استخدام Collections Runner لتشغيل اختبارات متعددة
3. إعداد Test Scripts مخصصة
4. حفظ البيانات في Variables
```

---

## 📋 قائمة الـ Endpoints

| المجموعة    | الـ Endpoint                    | الطريقة | الصلاحية       |
| ----------- | ------------------------------- | ------- | -------------- |
| Auth        | /auth/register                  | POST    | -              |
| Auth        | /auth/login                     | POST    | -              |
| Courses     | /courses                        | GET     | ADMIN, TEACHER |
| Courses     | /courses                        | POST    | ADMIN          |
| Courses     | /courses/:id                    | GET     | ADMIN, TEACHER |
| Courses     | /courses/:id                    | PATCH   | ADMIN          |
| Courses     | /courses/:id                    | DELETE  | ADMIN          |
| Sections    | /sections                       | GET     | ADMIN, TEACHER |
| Sections    | /sections                       | POST    | ADMIN          |
| Sections    | /sections/:id                   | GET     | ADMIN, TEACHER |
| Sections    | /sections/:id                   | PATCH   | ADMIN          |
| Sections    | /sections/:id                   | DELETE  | ADMIN          |
| Students    | /students                       | GET     | ADMIN, TEACHER |
| Students    | /students                       | POST    | ADMIN          |
| Students    | /students/:id                   | GET     | ADMIN, TEACHER |
| Students    | /students/:id                   | PATCH   | ADMIN          |
| Students    | /students/:id                   | DELETE  | ADMIN          |
| Teachers    | /teachers/assign                | POST    | ADMIN          |
| Teachers    | /teachers/section/:sectionId    | GET     | ADMIN, TEACHER |
| Enrollments | /enrollments                    | POST    | ADMIN          |
| Enrollments | /enrollments/section/:sectionId | GET     | ADMIN, TEACHER |
| Enrollments | /enrollments/student/:studentId | GET     | ADMIN, TEACHER |
| Attendance  | /attendance/:sectionId/mark     | POST    | TEACHER        |
| Attendance  | /attendance/:sectionId          | GET     | TEACHER        |
| Attendance  | /attendance/:sectionId/today    | GET     | TEACHER        |

---

## 💾 كيفية حفظ البيانات تلقائياً

### في تبويب Tests بعد كل طلب:

**مثال 1: حفظ التوكن بعد Login**

```javascript
if (pm.response.code === 200) {
  var jsonData = pm.response.json();
  pm.environment.set('adminToken', jsonData.access_token);
}
```

**مثال 2: حفظ المعرف بعد Create**

```javascript
if (pm.response.code === 201) {
  var jsonData = pm.response.json();
  pm.environment.set('courseId', jsonData.id);
}
```

---

## ⚠️ استكشاف الأخطاء

### 401 Unauthorized

- ✅ تأكد من تسجيل الدخول
- ✅ تحقق من التوكن
- ✅ أضف Authorization header

### 403 Forbidden

- ✅ تحقق من الصلاحيات
- ✅ استخدم الحساب المناسب

### 400 Bad Request

- ✅ تحقق من صيغة JSON
- ✅ تأكد من المتغيرات

### 404 Not Found

- ✅ تحقق من وجود المورد
- ✅ اتبع التسلسل الصحيح

---

## 📞 الدعم والمساعدة

إذا واجهت أي مشاكل:

1. اقرأ POSTMAN_GUIDE_AR.md
2. تحقق من حالة الخادم
3. راجع سجلات الخادم
4. استخدم Collection Runner لتشخيص المشاكل

---

## 🎉 النتائج المتوقعة

بعد الاختبار الكامل يجب أن ترى:

- ✅ 60+ اختبار ناجح
- ✅ جميع البيانات تم إنشاؤها بنجاح
- ✅ جميع العمليات تمت بدون أخطاء
- ✅ جميع الحضور تم تسجيله بنجاح

---

**Happy Testing! 🚀**

آخر تحديث: 2024-06-14
