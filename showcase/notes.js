// SPDX-License-Identifier: GPL-3.0-or-later
const notes = {
  en: {
    labels: ['When to use it', 'Try it', 'Integration example', 'Install the archive as described in the package guide. In an empty page, add the HTML and load the module after it with a bundler that handles CSS imports. Translate labels and messages in your app.', 'Live markup'],
    buttons: ['Use a button for a command. Use a switch for a setting that stays on.', 'Tab to Save SVG and press Enter. Saving leaves the print open for editing.'],
    switches: ['Give independent options separate switches. Use radio buttons for a single choice.', 'Tab to Stars. Press Space to hide the stars and again to restore them.'],
    hints: ['Keep essential instructions visible. Reserve a tooltip for extra detail.', 'Tab to the button. Press Escape to dismiss the hint without losing focus.'],
    precision: ['Pair a slider with a field for exact adjustments. For two fixed values, offer a choice.', 'Enter 250 for zoom and press Enter. Read the bounds and press Escape to recover. Enter 125 and press Enter.'],
    collection: ['Use search for long lists. Offer a few short choices directly.', 'Browse with Up and Down. Enter selects a layer. Tab to its eye and press Space twice.'],
    workspace: ['Group related commands in a toolbar. Keep a single action directly accessible.', 'Use Left and Right in the toolbar. Open the actions and request a reset. Escape closes one level at a time.'],
    time: ['Use a timeline when the path matters. For a single still, use a number field.', 'Focus the timeline. Hold B to compare at this frame and release to return.'],
    colour: ['Use named swatches for a fixed palette. Add exact entry for custom inks.', 'Change a hex digit. Escape restores the previous ink. Apply keeps the new one.'],
    type: ['Set a short title in Newsreader. Use IBM Plex Sans for readings and labels.', 'Zoom the browser to 200% and switch languages. Check line breaks, digits and fallback glyphs.']
  },
  fr: {
    labels: ['Quand l’utiliser', 'À essayer', 'Exemple d’intégration', 'Installez l’archive selon le guide du paquet. Dans une page vide, ajoutez le HTML puis chargez le module avec un outil qui gère les imports CSS. Traduisez les libellés et les messages dans votre application.', 'Balisage actuel'],
    buttons: ['Un bouton lance une commande. Un interrupteur conserve un réglage.', 'Avec Tab, passez au bouton d’enregistrement du SVG. Appuyez sur Entrée. La gravure reste modifiable.'],
    switches: ['Séparez les options indépendantes. Pour un choix unique, utilisez des boutons radio.', 'Avec Tab, passez aux étoiles. Appuyez sur Espace pour les masquer et de nouveau pour les afficher.'],
    hints: ['Gardez les consignes essentielles visibles. Réservez les infobulles aux précisions.', 'Avec Tab, passez au bouton. Échap ferme l’infobulle sans déplacer le focus.'],
    precision: ['Associez un champ au curseur pour un réglage précis. Pour deux valeurs fixes, proposez un choix.', 'Saisissez 250 pour le zoom et validez. Lisez les limites puis appuyez sur Échap. Saisissez 125 puis validez avec Entrée.'],
    collection: ['Proposez une recherche dans les longues listes. Affichez directement les choix peu nombreux.', 'Parcourez les calques avec les flèches verticales. Entrée sélectionne un calque. Passez à l’œil avec Tab et appuyez deux fois sur Espace.'],
    workspace: ['Regroupez les commandes liées dans une barre. Laissez une action isolée directement accessible.', 'Parcourez la barre avec les flèches horizontales. Demandez une réinitialisation dans les actions. Échap ferme un niveau à la fois.'],
    time: ['Utilisez une chronologie pour suivre une trajectoire. Un champ numérique suffit pour une image fixe.', 'Dans la chronologie, maintenez B pour comparer cette image puis relâchez pour revenir.'],
    colour: ['Nommez les couleurs d’une palette fixe. Ajoutez un champ pour les encres personnalisées.', 'Modifiez un chiffre hexadécimal. Échap rétablit l’encre précédente. Appliquez pour conserver la nouvelle.'],
    type: ['Réservez Newsreader aux titres courts. Utilisez IBM Plex Sans pour les valeurs et les libellés.', 'Réglez le zoom du navigateur à 200 % et changez de langue. Vérifiez les retours à la ligne, les chiffres et les polices de remplacement.']
  },
  ar: {
    labels: ['متى تستخدمه', 'جرّب بنفسك', 'مثال على الدمج', 'ثبّت الأرشيف حسب دليل الحزمة. أضف شيفرة HTML في صفحة فارغة ثم حمّل الوحدة بأداة تدعم استيراد CSS. ترجم التسميات والرسائل في تطبيقك.', 'الشيفرة الحالية'],
    buttons: ['استخدم زرًا لتنفيذ أمر ومفتاح تبديل لإعداد يحتفظ بحالته.', 'انتقل بمفتاح Tab إلى زر حفظ SVG واضغط Enter. يمكنك مواصلة التحرير بعد الحفظ.'],
    switches: ['خصّص مفتاح تبديل لكل خيار مستقل. استخدم أزرار الاختيار لتحديد خيار واحد.', 'انتقل إلى النجوم بمفتاح Tab. اضغط مفتاح المسافة لإخفائها ومرة أخرى لإظهارها.'],
    hints: ['أبقِ التعليمات الأساسية ظاهرة واستخدم التلميح للتفاصيل الإضافية.', 'انتقل بمفتاح Tab إلى الزر. اضغط Escape لإخفاء التلميح مع بقاء التركيز على الزر.'],
    precision: ['اجمع بين شريط التمرير وحقل إدخال للضبط الدقيق. لقيمتين ثابتتين اعرض خيارين.', 'أدخل ٢٥٠ للتكبير واضغط Enter واقرأ الحدود ثم اضغط Escape للتراجع. أدخل ١٢٥ واضغط Enter.'],
    collection: ['أضف البحث للقوائم الطويلة واعرض الخيارات القليلة مباشرة.', 'تصفّح بالسهمين لأعلى ولأسفل. اضغط Enter لتحديد طبقة ثم Tab للانتقال إلى العين واضغط مفتاح المسافة مرتين.'],
    workspace: ['اجمع الأوامر المرتبطة في شريط أدوات. اعرض الأمر المنفرد مباشرة.', 'تنقّل بالسهمين الأفقيين في الشريط. افتح الإجراءات واطلب إعادة الضبط. يغلق Escape مستوى واحدًا في كل مرة.'],
    time: ['استخدم الخط الزمني لتتبّع المسار. يكفي حقل رقمي لصورة ثابتة.', 'ضع التركيز على الخط الزمني. اضغط مطوّلًا على B للمقارنة في الإطار نفسه ثم اتركه للعودة.'],
    colour: ['سمِّ ألوان اللوحة الثابتة وأضف حقلًا دقيقًا للأحبار المخصّصة.', 'غيّر رقمًا في الرمز السداسي. اضغط Escape لاستعادة الحبر السابق أو طبّق التغيير للاحتفاظ بالجديد.'],
    type: ['استخدم Newsreader للعناوين اللاتينية القصيرة وIBM Plex Sans للقيم والتسميات اللاتينية.', 'كبّر الصفحة إلى ٢٠٠٪ وغيّر اللغة. راجع التفاف السطور والأرقام وأشكال الحروف في الخطوط البديلة.']
  }
}

function exposeRecipe(open) {
  byId('integrate').setAttribute('aria-expanded', String(open))
  byId('recipe').hidden = !open
}

document.getElementById('integrate').addEventListener('click', () => exposeRecipe(byId('recipe').hidden))

function showNotes(page, locale) {
  const copy = notes[locale]
  const ids = ['usage', 'keys', 'integrate', 'setup', 'liveCode', 'choice', 'gesture']
  const values = [...copy.labels, ...copy[page]]
  ids.forEach((id, i) => { byId(id).textContent = values[i] })
  exposeRecipe(false)
  const sample = recipes[['switches', 'hints'].includes(page) ? 'buttons' : page]
  const [html, js] = document.querySelectorAll('#recipe code')
  html.textContent = sample.html
  js.textContent = sample.js
}
