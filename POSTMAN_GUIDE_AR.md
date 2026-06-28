# 📋 دليل استخدام مجموعة Postman - نظام تتبع الحضور

## 🚀 البدء السريع

### 1. استيراد المجموعة في Postman

1. افتح **Postman**
2. اضغط **Import**
3. اختر ملف `postman_collection_complete.json`
4. اضغط **Import**

### 2. إعداد المتغيرات

المجموعة تحتوي على متغيرات مهمة:

| المتغير        | الوصف        | الافتراضي                |
| -------------- | ------------ | ------------------------ |
| `baseUrl`      | رابط API     | http://localhost:3000    |
| `adminToken`   | توكن المسؤول | فارغ - احفظه من Login    |
| `teacherToken` | توكن المعلم  | فارغ - احفظه من Login    |
| `studentToken` | توكن الطالب  | فارغ - احفظه من Login    |
| `courseId`     | معرف المقرر  | فارغ - احفظه بعد الإنشاء |
| `sectionId`    | معرف القسم   | فارغ - احفظه بعد الإنشاء |
| `studentId`    | معرف الطالب  | فارغ - احفظه بعد الإنشاء |
| `teacherId`    | معرف المعلم  | فارغ - احفظه             |

---

## 📚 تسلسل الاختبار الموصى به

### المرحلة 1️⃣: المصادقة

```
1. Register - Admin
   └─ انسخ البريد والكلمة المرور
2. Register - Teacher
   └─ انسخ البريد والكلمة المرور
3. Register - Student
   └─ انسخ البريد والكلمة المرور
4. Login - Admin
   └─ ضع الرد في: Tests → Set variable "adminToken"
5. Login - Teacher
   └─ ضع الرد في: Tests → Set variable "teacherToken"
6. Login - Student
   └─ ضع الرد في: Tests → Set variable "studentToken"
```

### المرحلة 2️⃣: إدارة المقررات والأقسام

```
1. Create Course
   └─ احفظ courseId من الرد
2. Get All Courses
   └─ تحقق من ظهور المقرر
3. Get Course by ID
4. Create Section
   └─ احفظ sectionId من الرد
5. Get All Sections
6. Get Section by ID
7. Update Section
8. Update Course
```

### المرحلة 3️⃣: إدارة الطلاب

```
1. Create Student
   └─ احفظ studentId من الرد
2. Get All Students
3. Get Student by ID
4. Update Student
```

### المرحلة 4️⃣: تسجيل الطلاب

```
1. Create Enrollment (سجل الطالب في القسم)
2. Get Enrollments by Section
3. Get Enrollments by Student
```

### المرحلة 5️⃣: إدارة المعلمين

```
1. Assign Teacher to Section
2. Get Teachers by Section
```

### المرحلة 6️⃣: تسجيل الحضور

```
1. Mark Attendance (استخدم teacherToken)
2. Get Section Attendance
3. Get Section Attendance by Date
4. Get Today's Attendance
```

---

## 🔑 أمثلة على الحفظ الآلي للمتغيرات

### بعد تسجيل الدخول (Login)

في تبويب **Tests**، أضف:

```javascript
if (pm.response.code === 200) {
  var jsonData = pm.response.json();
  if (jsonData.access_token) {
    pm.environment.set('adminToken', jsonData.access_token);
  }
}
```

### بعد إنشاء المقرر (Create Course)

في تبويب **Tests**، أضف:

```javascript
if (pm.response.code === 201) {
  var jsonData = pm.response.json();
  if (jsonData.id) {
    pm.environment.set('courseId', jsonData.id);
  }
}
```

### بعد إنشاء القسم (Create Section)

```javascript
if (pm.response.code === 201) {
  var jsonData = pm.response.json();
  if (jsonData.id) {
    pm.environment.set('sectionId', jsonData.id);
  }
}
```

### بعد إنشاء الطالب (Create Student)

```javascript
if (pm.response.code === 201) {
  var jsonData = pm.response.json();
  if (jsonData.id) {
    pm.environment.set('studentId', jsonData.id);
  }
}
```

---

## 🔐 ملاحظات أمان مهمة

### 1️⃣ الصلاحيات (Roles)

- **ADMIN**: يمكنه إنشاء/تحديث/حذف المقررات والأقسام والطلاب
- **TEACHER**: يمكنه تسجيل الحضور فقط
- **STUDENT**: وصول محدود

### 2️⃣ التوكنات

- **لا تنسَ** إضافة `Bearer` قبل التوكن في header
- كل عملية تتطلب `Authorization: Bearer {{token}}`

### 3️⃣ معايير إنشاء الحسابات

- البريد الإلكتروني: **فريد** و صيغة صحيحة
- كلمة المرور: **6 أحرف على الأقل**
- الدور: `ADMIN` أو `TEACHER` أو `STUDENT`

---

## ⚠️ مشاكل شائعة وحلولها

### ❌ `401 Unauthorized`

- تأكد من تسجيل الدخول أولاً
- تحقق من التوكن في المتغيرات
- تأكد من إضافة `Authorization` header

### ❌ `403 Forbidden`

- الصلاحيات غير كافية
- استخدم `adminToken` للعمليات التي تتطلب ADMIN
- استخدم `teacherToken` لتسجيل الحضور

### ❌ `400 Bad Request`

- تحقق من البيانات المرسلة
- تأكد من صيغة JSON
- راجع الحقول المطلوبة

### ❌ `404 Not Found`

- تأكد من وجود المورد
- تحقق من صحة المعرفات (IDs)
- استخدم `Get All` قبل العمليات الأخرى

---

## 💡 نصائح إضافية

### 1️⃣ استخدام Collections Runner

```
1. اضغط على Collection → Run
2. حدد الطلبات المراد تشغيلها
3. اضغط Run
4. تتبع النتائج في التقرير
```

### 2️⃣ حفظ البيانات للاختبارات المتكررة

```javascript
// في تبويب Tests بعد كل إنشاء
pm.collectionVariables.set('variable_name', value);
```

### 3️⃣ اختبار استجابات صحيحة

```javascript
pm.test('Response status is 200', function () {
  pm.response.to.have.status(200);
});

pm.test('Response has id', function () {
  var jsonData = pm.response.json();
  pm.expect(jsonData).to.have.property('id');
});
```

---

## 📊 خطوات الاختبار الشاملة

```
Start
  ↓
1. Register 3 users (Admin, Teacher, Student)
  ↓
2. Login with all users (save tokens)
  ↓
3. Create Courses (save courseId)
  ↓
4. Create Sections (save sectionId)
  ↓
5. Create Students (save studentId)
  ↓
6. Enroll Students in Sections
  ↓
7. Assign Teachers to Sections
  ↓
8. Mark Attendance
  ↓
9. Get Reports
  ↓
End
```

---

## 🛠️ تخصيص البيانات

يمكنك تعديل البيانات في كل طلب:

```json
// مثال: Create Course
{
  "code": "CS201",
  "name": "Database Systems",
  "credits": 4,
  "description": "Learn databases",
  "isActive": true
}
```

---

## 📞 الدعم

إذا واجهت مشاكل:

1. تحقق من حالة الخادم (Server Status)
2. راجع سجلات الخادم
3. تأكد من قاعدة البيانات
4. استخدم Browser DevTools لمراقبة الطلبات

**Happy Testing! 🎉**
