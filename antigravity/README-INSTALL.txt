gemini-proof v2.1 (Enterprise Edition) - دليل التثبيت لـ Antigravity و Gemini CLI
إعداد وتطوير: AKRAM-FOUAD
================================================================================

الطريقة 1: التثبيت العام التلقائي الكامل (النواة + الحزم + إضافة Dual-Office) — موصى به
----------------------------------------------------------------------------------------
على Windows (PowerShell):
1. استنسخ أو فك ضغط المستودع بالكامل.
2. شغّل سكربت install.ps1 من المجلد الرئيسي:
   powershell -ExecutionPolicy Bypass -File .\install.ps1
3. يقوم السكربت تلقائياً بما يلي:
   - حفظ نسخة احتياطية من GEMINI.md القديم.
   - تثبيت النواة والمراجع الستة وحزمة packs/blender-3d.md (8 ملفات) في %USERPROFILE%\.gemini\.
   - نسخ أي إضافة سابقة إلى .gemini-proof-backups\ (خارج config\plugins\ حتى لا تتكرر).
   - تثبيت إضافة dual-office-governance v2.5.0 (10 ملفات) والتحقق من جميع الملفات الـ 18.
4. خيارات إضافية عند الحاجة:
   -CoreOnly     لتثبيت النواة والمراجع فقط
   -PluginOnly   لتثبيت إضافة Dual-Office فقط
   -TargetDir    لتحديد مجلد بديل عن %USERPROFILE%\.gemini

على macOS / Linux:
  chmod +x install.sh && ./install.sh
  (يدعم الخيارات: --core-only  |  --plugin-only  |  --target <dir>)

الطريقة 2: التثبيت على مستوى مشروع واحد + حواجز الحماية الصلبة
----------------------------------------------------------------
انسخ محتويات مجلد antigravity/project/ (ملف AGENTS.md + مجلد references/) إلى جذر المشروع.
ولتفعيل الحماية الآلية، انسخ templates/hooks/ إلى .agents/ واستفد من قوالب templates/gates/ وtemplates/audit/ux-smoke.mjs.

بعد التثبيت، افتح محادثة جديدة (+ New Conversation) في Antigravity أو Gemini CLI.
