// SPDX-License-Identifier: GPL-3.0-or-later
const guideWords = {
  en: {
    controls: 'Controls', foundations: 'Foundations', buttons: 'Buttons', switches: 'Switches',
    hints: 'Tooltips', precision: 'Precision input', collection: 'Collection', colour: 'Colour', type: 'Typography',
    emphasis: 'Emphasis', quiet: 'Quiet', outline: 'Outline', primary: 'Primary', markup: 'View markup',
    focus: 'Focus and hover', tryHint: 'Tab to the button or hover over it. Press Escape to dismiss the hint.',
    inspect: 'Inspect detail', inspectHint: 'Show the centre of the print at twice its size.',
    magnification: 'Zoom', adjustments: 'Adjustments', sunOffset: 'Sun offset', percent: '%', pixel: 'px',
    precisionNote: 'Zoom changes the view. Sun offset moves the sun and its reflection in the saved print.',
    scale: { decrease: 'Decrease zoom', increase: 'Increase zoom', bounds: '100–200% in steps of 25%' },
    offset: { decrease: 'Decrease sun offset', increase: 'Increase sun offset', bounds: '−120 to 120 px in steps of 5 px' },
    preview: value => 'Preview · Started at ' + value,
    invalid: (bounds, value) => 'Use ' + bounds + '. Kept ' + value + '.',
    rejected: value => 'Change declined. Kept ' + value + '.',
    art: 'Print', view: 'View',
    search: 'Find layers', filter: 'Layer group', all: 'All', show: 'Show selected', reveal: 'Reveal selected',
    count: (n, total) => n ? n + ' of ' + total : 'No matches',
    roles: 'Visual roles', pair: 'Type pairing',
    about: {
      buttons: 'Compare three ways to present the same command. Use the strongest emphasis for the main action.',
      switches: 'Change one setting immediately. The label stays the same as the switch moves.',
      hints: 'Add a short description to a control that already has a clear name.',
      precision: 'Drag, step or type a value. Escape cancels an edit in progress.',
      collection: 'Find a layer, then change its visibility. Filtering preserves the selection.',
      colour: 'Each role names a purpose. The warm selection and cool focus colours remain independent.',
      type: 'Use expressive titles and quiet control labels. The bundled fonts cover Latin text. Other scripts use local fallbacks.'
    }
  },
  fr: {
    controls: 'Commandes', foundations: 'Fondements', buttons: 'Boutons', switches: 'Interrupteurs',
    hints: 'Infobulles', precision: 'Saisie précise', collection: 'Collection', colour: 'Couleur', type: 'Typographie',
    emphasis: 'Hiérarchie', quiet: 'Discret', outline: 'Contour', primary: 'Principal', markup: 'Voir le code',
    focus: 'Focus et survol', tryHint: 'Utilisez Tab ou survolez le bouton. Appuyez sur Échap pour masquer l’infobulle.',
    inspect: 'Voir le détail', inspectHint: 'Agrandir deux fois le centre de l’estampe.',
    magnification: 'Zoom', adjustments: 'Réglages', sunOffset: 'Décalage du soleil', percent: '%', pixel: 'px',
    precisionNote: 'Le zoom modifie la vue. Le décalage déplace le soleil et son reflet dans l’estampe enregistrée.',
    scale: { decrease: 'Réduire le zoom', increase: 'Augmenter le zoom', bounds: '100 à 200 % par pas de 25 %' },
    offset: { decrease: 'Réduire le décalage', increase: 'Augmenter le décalage', bounds: '−120 à 120 px par pas de 5 px' },
    preview: value => 'Aperçu · Valeur initiale de ' + value,
    invalid: (bounds, value) => 'Saisissez de ' + bounds + '. Valeur conservée à ' + value + '.',
    rejected: value => 'Modification refusée. Valeur conservée à ' + value + '.',
    art: 'Estampe', view: 'Vue',
    search: 'Rechercher', filter: 'Groupe de calques', all: 'Tous', show: 'Voir la sélection', reveal: 'Révéler la sélection',
    count: (n, total) => n ? n + ' sur ' + total : 'Aucun résultat',
    roles: 'Rôles visuels', pair: 'Polices',
    about: {
      buttons: 'Comparez trois façons de présenter la même commande. Réservez le bouton le plus visible à l’action principale.',
      switches: 'Modifiez un réglage immédiatement. Son libellé reste le même.',
      hints: 'Ajoutez une courte description à une commande qui porte déjà un nom clair.',
      precision: 'Déplacez le curseur, avancez par pas ou saisissez une valeur. Échap rétablit la valeur précédente.',
      collection: 'Trouvez un calque et modifiez sa visibilité. Le filtre conserve la sélection.',
      colour: 'Chaque rôle a un usage. La sélection et le focus utilisent des couleurs distinctes.',
      type: 'Associez des titres expressifs à des libellés discrets. Les polices fournies couvrent le latin. Les autres écritures utilisent les polices locales.'
    }
  },
  ar: {
    controls: 'عناصر التحكم', foundations: 'الأسس', buttons: 'الأزرار', switches: 'المفاتيح',
    hints: 'التلميحات', precision: 'الإدخال الدقيق', collection: 'المجموعة', colour: 'الألوان', type: 'الخطوط',
    emphasis: 'درجة البروز', quiet: 'هادئ', outline: 'محدد بإطار', primary: 'رئيسي', markup: 'عرض الشفرة',
    focus: 'التركيز والتمرير', tryHint: 'انتقل إلى الزر بمفتاح Tab أو مرّر المؤشر فوقه. اضغط Escape لإخفاء التلميح.',
    inspect: 'عرض التفاصيل', inspectHint: 'تكبير وسط اللوحة إلى ضعف حجمه.',
    magnification: 'التكبير', adjustments: 'التعديلات', sunOffset: 'إزاحة الشمس', percent: '٪', pixel: 'بكسل',
    precisionNote: 'يغيّر التكبير طريقة العرض. تحرّك الإزاحة الشمس وانعكاسها في اللوحة المحفوظة.',
    scale: { decrease: 'تقليل التكبير', increase: 'زيادة التكبير', bounds: '١٠٠ إلى ٢٠٠٪ بخطوات من ٢٥٪' },
    offset: { decrease: 'تقليل الإزاحة', increase: 'زيادة الإزاحة', bounds: '−١٢٠ إلى ١٢٠ بكسل بخطوات من ٥ بكسل' },
    preview: value => 'معاينة · القيمة الأصلية ' + value,
    invalid: (bounds, value) => 'أدخل قيمة من ' + bounds + '. بقيت القيمة ' + value + '.',
    rejected: value => 'رُفض التغيير. بقيت القيمة ' + value + '.',
    art: 'اللوحة', view: 'العرض',
    search: 'بحث في الطبقات', filter: 'مجموعة الطبقات', all: 'الكل', show: 'عرض المحدد', reveal: 'إظهار المحدد',
    count: (n, total) => n ? n.toLocaleString('ar-EG') + ' من ' + total.toLocaleString('ar-EG') : 'لا توجد نتائج',
    roles: 'أدوار الألوان', pair: 'تنسيق الخطوط',
    about: {
      buttons: 'قارن بين ثلاث طرق لعرض الأمر نفسه. استخدم الزر الأبرز للإجراء الرئيسي.',
      switches: 'تتغير الإعدادات فورًا ويبقى اسم المفتاح ثابتًا.',
      hints: 'أضف وصفًا موجزًا إلى عنصر تحكم يحمل اسمًا واضحًا.',
      precision: 'اسحب المؤشر أو غيّر القيمة بخطوات أو اكتبها. اضغط Escape أثناء التعديل لاستعادة القيمة السابقة.',
      collection: 'ابحث عن طبقة ثم غيّر ظهورها. لا يغيّر البحث الطبقة المحددة.',
      colour: 'لكل لون غرض. يختلف لون التحديد عن لون التركيز.',
      type: 'استخدم عناوين بارزة وتسميات بسيطة. تدعم الخطوط المرفقة النص اللاتيني وتستخدم النصوص الأخرى خطوط النظام.'
    }
  }
}
