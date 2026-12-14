gemini-proof v2.0 (Enterprise Edition) - دليل التثبيت لـ Antigravity و Gemini CLI
إعداد وتطوير: AKRAM-FOUAD
================================================================================

الطريقة 1: التثبيت العام التلقائي الكامل (النواة + إضافة Dual-Office) — موصى به
--------------------------------------------------------------------------------
على Windows (PowerShell):
1. استنسخ أو فك ضغط المستودع بالكامل.
2. شغّل سكربت install.ps1 من المجلد الرئيسي:
   powershell -ExecutionPolicy Bypass -File .\install.ps1
3. يقوم السكربت تلقائياً بما يلي:
   - حفظ نسخة احتياطية من GEMINI.md القديم.
   - تثبيت النواة والمراجع السبعة (8 ملفات) في %USERPROFILE%\.gemini\ مع ضبط المسارات المطلقة.
   - نسخ أي إضافة سابقة إلى .gemini-proof-backups\ (خارج config\plugins\ حتى لا تتكرر).
   - تثبيت إضافة dual-office-governance v2.4.0 (10 ملفات) والتحقق من جميع الملفات الـ 18.
4. خيارات إضافية عند الحاجة:
   -CoreOnly     لتثبيت النواة والمراجع فقط
   -PluginOnly   لتثبيت إضافة Dual-Office فقط
   -TargetDir    لتحديد مجلد بديل عن %USERPROFILE%\.gemini

على macOS / Linux:
  chmod +x install.sh && ./install.sh
  (يدعم الخيارات: --core-only  |  --plugin-only  |  --target <dir>)

الطريقة 2: التثبيت على مستوى مشروع واحد فقط
--------------------------------------------------------------------------------
انسخ محتويات مجلد antigravity/project/ (ملف AGENTS.md + مجلد references/ ذو 7 ملفات)
إلى جذر المشروع الذي تريد تفعيل النظام فيه.

بعد التثبيت، افتح محادثة جديدة (+ New Conversation) في Antigravity أو Gemini CLI.
