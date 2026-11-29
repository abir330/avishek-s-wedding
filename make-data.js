const fs = require('fs');
const path = require('path');

const albumSelections = {
  'Asirbad both': ['8297', '8336', '8374', '8398', '8401', '8402', '8404', '8408'],
  'Reciption group': ['8419', '8450', '8455', '8471', '8488', '8498', '8499', '8505', '8510', '8518', '8527', '8529', '8535', '8543', '8546', '8554', '8578', '8585', '8590', '8605', '8609', '8611', '8620', '8624', '8641', '8647', '8649', '8656', '8662', '8667', '8671', '8675', '8684', '8686', '8694', '8698', '8700', '8707', '8711', '8735', '8744', '8746', '8753', '8754', '8759', '8763', '8770'],
  'wedding ceremony': ['2899', '2902', '2905', '2907', '2911', '2913', '2916', '2918', '2948', '2953', '2957', '2959', '2971', '2975', '2978', '2992', '3004', '3007', '3010', '3017', '3027', '3035', '3068', '3073', '3075', '3087', '3093', '3102', '3167', '3169', '3178', '3196', '3197', '3205', '3213', '3218', '3220', '3223', '3237', '3245', '3261', '3276', '3281', '3322', '3326', '3341', '3359', '3401'],
  'Reciption couple': ['8437', '8442', '8458'],
  'single photo': ['3051', '3053', '3061', '3121', '3127', '9938'],
  'Others': ['8355']
};

const categories = [
  { id: 'wedding', folder: 'wedding ceremony', name: 'Wedding Ceremony', nameBn: 'বিবাহ অনুষ্ঠান', date: '2024-11-27', desc: 'Sacred Vedic rituals, Bor Boron, Subho Drishti, Mala Badal, and Sindoor Daan' },
  { id: 'asirbad', folder: 'Asirbad both', name: 'Asirbad Blessing', nameBn: 'আশীর্বাদ পর্ব', date: '2024-11-29', desc: 'Auspicious elder blessings with Dhan-Dubba and traditional rituals' },
  { id: 'couple', folder: 'Reciption couple', name: 'Reception Couple', nameBn: 'প্রীতিভোজ দম্পতি', date: '2024-11-29', desc: 'Royal couple portraits on the floral decorated stage' },
  { id: 'group', folder: 'Reciption group', name: 'Reception Guests', nameBn: 'প্রীতিভোজ অতিথি ও পরিবার', date: '2024-11-29', desc: 'Precious moments with beloved family members, relatives, and guests' },
  { id: 'single', folder: 'single photo', name: 'Solo Portraits', nameBn: 'একক প্রতিকৃতি', date: '2024-11-27', desc: 'Portraits of Avishek, Shilpa, and loved ones in ethnic attire' },
  { id: 'others', folder: 'Others', name: 'Candid & Moments', nameBn: 'অন্যান্য স্মৃতি', date: '2024-11-29', desc: 'Candid smiles, venue illuminations, and joyful celebration vibes' }
];

const allPhotos = [];
let idCounter = 1;

for (const cat of categories) {
  const dirPath = cat.folder;
  if (!fs.existsSync(dirPath)) continue;
  const files = fs.readdirSync(dirPath).filter(f => /\.(jpg|jpeg|png)$/i.test(f));
  files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  const selectNums = albumSelections[cat.folder] || [];

  files.forEach(fileName => {
    const isSelected = selectNums.some(num => fileName.includes(num));
    const fileStat = fs.statSync(path.join(dirPath, fileName));
    const cleanId = fileName.replace(/\.[^/.]+$/, '');
    const thumbRelPath = 'thumbs/' + cat.folder + '/' + fileName;
    const hasThumb = fs.existsSync(thumbRelPath);

    allPhotos.push({
      id: idCounter++,
      filename: fileName,
      cleanId: cleanId,
      folder: cat.folder,
      category: cat.id,
      categoryName: cat.name,
      categoryNameBn: cat.nameBn,
      path: cat.folder + '/' + fileName,
      thumb: hasThumb ? thumbRelPath : (cat.folder + '/' + fileName),
      hasThumb: hasThumb,
      size: fileStat.size,
      sizeFormatted: (fileStat.size / (1024 * 1024)).toFixed(1) + ' MB',
      isSelected: isSelected
    });
  });
}

const videos = [
  { id: 'v1', file: 'part 11.mp4', title: 'Wedding Cinema - Part 1', titleBn: 'বিবাহ সিনেমা - পর্ব ১', duration: 'Full Length HD', size: '2.96 GB', desc: 'Beginning of the grand wedding festivities, morning rituals & music' },
  { id: 'v2', file: 'part 22.mp4', title: 'Wedding Cinema - Part 2', titleBn: 'বিবাহ সিনেমা - পর্ব ২', duration: 'Full Length HD', size: '4.05 GB', desc: 'Bor Boron, groom reception, and sacred mantras before the altar' },
  { id: 'v3', file: 'part 33.mp4', title: 'Wedding Cinema - Part 3', titleBn: 'বিবাহ সিনেমা - পর্ব ৩', duration: 'Full Length HD', size: '2.58 GB', desc: 'Subho Drishti, Mala Badal, Saat Paake Ghaura & Sindoor Daan' },
  { id: 'v4', file: 'part 44.mp4', title: 'Wedding Cinema - Part 4', titleBn: 'বিবাহ সিনেমা - পর্ব ৪', duration: 'Full Length HD', size: '2.16 GB', desc: 'Kanya Sampradan, elder blessings, Bodhubaran and joyous feast' },
  { id: 'v5', file: 'part 55.mp4', title: 'Wedding Cinema - Part 5', titleBn: 'বিবাহ সিনেমা - পর্ব ৫', duration: 'Full Length HD', size: '2.83 GB', desc: 'Grand Reception gala, couple stage celebration & guest greetings' }
].map(v => ({
  ...v,
  path: 'video/' + v.file,
  thumb: 'thumbs/video/' + v.file.replace('.mp4', '.jpg')
}));

// Create thematic photobook spreads using the 113 selected photos
const selectedPhotos = allPhotos.filter(p => p.isSelected);

const spreads = [
  {
    spreadNum: 1,
    title: 'The Sacred Beginnings',
    titleBn: 'শুভ সূচনা ও গায়ে হলুদ',
    description: 'The golden dawn of wedding rituals filled with blessings and devotion.',
    category: 'wedding',
    leftPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['2899', '2902', '2905'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['2907', '2911', '2913', '2916'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 2,
    title: 'Vows of Eternal Love',
    titleBn: 'শুভদৃষ্টি ও শুভ লগ্ন',
    description: 'Eyes meeting for the first time behind betel leaves in auspicious anticipation.',
    category: 'wedding',
    leftPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['2918', '2948', '2953', '2957'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['2959', '2971', '2975', '2978'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 3,
    title: 'Mala Badal & Seven Steps',
    titleBn: 'মালাবদল ও সাতপাকে ঘোরা',
    description: 'Exchanging floral garlands and walking together hand in hand around the sacred fire.',
    category: 'wedding',
    leftPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['2992', '3004', '3007', '3010'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['3017', '3027', '3035', '3068'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 4,
    title: 'The Sacred Fire (Yajna & Khoi)',
    titleBn: 'অগ্নিসাক্ষী ও খই পোড়া',
    description: 'Offering puffed rice to Agni Devata as divine witness to an eternal union.',
    category: 'wedding',
    leftPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['3073', '3075', '3087', '3093'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['3102', '3167', '3169', '3178'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 5,
    title: 'Sindoor Daan - Bound in Sacred Red',
    titleBn: 'সিঁদুর দান ও শুভ দৃষ্টি',
    description: 'The pinnacle moment: applying sacred vermilion, sealing a bond for seven lifetimes.',
    category: 'wedding',
    leftPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['3196', '3197', '3205', '3213'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['3218', '3220', '3223', '3237'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 6,
    title: 'Union & New Beginnings',
    titleBn: 'বিবাহ সম্পাদন ও নতুন পথচলা',
    description: 'Ceremony completed with tears of joy, sweet smiles, and heartfelt family blessings.',
    category: 'wedding',
    leftPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['3245', '3261', '3276', '3281'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'wedding' && ['3322', '3326', '3341', '3359', '3401'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 7,
    title: 'Asirbad - Divine Blessings',
    titleBn: 'আশীর্বাদ অনুষ্ঠান',
    description: 'Elders touching heads with Dhan & Durba grass, bestowing prosperity and longevity.',
    category: 'asirbad',
    leftPhotos: selectedPhotos.filter(p => p.category === 'asirbad' && ['8297', '8336', '8374', '8398'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'asirbad' && ['8401', '8402', '8404', '8408'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 8,
    title: 'Portraits of Elegance',
    titleBn: 'একক সৌন্দর্য ও ঐতিহ্যবাহী রূপ',
    description: 'Avishek and Shilpa radiating grace in royal wedding finery.',
    category: 'single',
    leftPhotos: selectedPhotos.filter(p => p.category === 'single' && ['3051', '3053', '3061'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'single' && ['3121', '3127', '9938'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 9,
    title: 'The Royal Couple at Reception',
    titleBn: 'প্রীতিভোজ মঞ্চে রাজকীয় দম্পতি',
    description: 'Dressed in ivory and royal blue, celebrating together surrounded by blooming florals.',
    category: 'couple',
    leftPhotos: selectedPhotos.filter(p => p.category === 'couple' && ['8458'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'couple' && ['8437', '8442'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 10,
    title: 'Warm Family Greetings',
    titleBn: 'পারিবারিক মিলনমেলা ও শুভেচ্ছা',
    description: 'Generations coming together in laughter, warm hugs, and warm wishes.',
    category: 'group',
    leftPhotos: selectedPhotos.filter(p => p.category === 'group' && ['8419', '8450', '8455', '8471', '8488', '8498', '8499', '8505'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'group' && ['8510', '8518', '8527', '8529', '8535', '8543', '8546', '8554'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 11,
    title: 'Celebrations with Friends & Kin',
    titleBn: 'বন্ধুবান্ধব ও আত্মীয়দের আনন্দোল্লাস',
    description: 'Every guest adding their love to make the celebration unforgettable.',
    category: 'group',
    leftPhotos: selectedPhotos.filter(p => p.category === 'group' && ['8578', '8585', '8590', '8605', '8609', '8611', '8620', '8624', '8641', '8647', '8649', '8656'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'group' && ['8662', '8667', '8671', '8675', '8684', '8686', '8694', '8698', '8700', '8707', '8711'].some(n => p.cleanId.includes(n)))
  },
  {
    spreadNum: 12,
    title: 'Cherished Memories to Last Forever',
    titleBn: 'চিরস্মরণীয় রঙিন স্মৃতিমালা',
    description: 'The golden night concludes with endless smiles, sparkling lights, and happy hearts.',
    category: 'group',
    leftPhotos: selectedPhotos.filter(p => p.category === 'group' && ['8735', '8744', '8746', '8753', '8754', '8759', '8763', '8770'].some(n => p.cleanId.includes(n))),
    rightPhotos: selectedPhotos.filter(p => p.category === 'others' && ['8355'].some(n => p.cleanId.includes(n)))
  }
];

const jsContent = 'window.WEDDING_DATA = ' + JSON.stringify({
  couple: {
    groom: 'Avishek',
    groomBn: 'অভিষেক',
    bride: 'Shilpa',
    brideBn: 'শিল্পা',
    title: "Avishek & Shilpa's Wedding Album",
    titleBn: 'অভিষেক ও শিল্পার শুভ বিবাহ ও স্মৃতি অ্যালবাম',
    weddingDate: '2024-11-27',
    weddingDateStr: '27th November 2024',
    weddingDateBn: '১১ই অগ্রহায়ণ, ১৪৩১ (২৭ নভেম্বর ২০২৪)',
    receptionDate: '2024-11-29',
    receptionDateStr: '29th November 2024',
    receptionDateBn: '১৩ই অগ্রহায়ণ, ১৪৩১ (২৯ নভেম্বর ২০২৪)',
    location: 'West Bengal, India',
    locationBn: 'পশ্চিমবঙ্গ, ভারত'
  },
  categories: categories.map(c => ({
    ...c,
    count: allPhotos.filter(p => p.category === c.id).length
  })),
  totalPhotos: allPhotos.length,
  totalSelected: selectedPhotos.length,
  totalVideos: videos.length,
  photos: allPhotos,
  spreads: spreads,
  videos: videos
}, null, 2) + ';\n';

fs.writeFileSync('gallery-data.js', jsContent, 'utf8');
console.log('Saved gallery-data.js successfully! Total photos:', allPhotos.length, 'Spreads:', spreads.length);
