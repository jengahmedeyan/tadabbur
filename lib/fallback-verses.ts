export interface FallbackVerse {
  key: string
  textUthmani: string
  translation: string
  tafsir: string
}

export const FALLBACK_VERSES: FallbackVerse[] = [
  {
    key: '2:286',
    textUthmani:
      'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ',
    translation:
      'Allah does not burden a soul beyond that it can bear. It will have the consequence of what good it has gained, and it will bear the consequence of what evil it has earned.',
    tafsir:
      'This verse is one of the most comforting in the entire Quran. Allah, in His infinite mercy, does not place upon any soul a burden greater than it can carry. Every hardship you face has been measured and weighed — it is something you are capable of bearing. The verse also reminds us of personal accountability: each soul reaps what it sows.',
  },
  {
    key: '94:5',
    textUthmani: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
    translation: 'For indeed, with hardship will be ease.',
    tafsir:
      'The Arabic uses "with" (مَعَ), not "after" — indicating that ease accompanies hardship simultaneously, not merely after it. Furthermore, scholars note that the word "hardship" (al-usr) is definite (with "al-"), while "ease" (yusran) is indefinite — meaning one hardship is paired with multiple eases. This verse was revealed when the Muslims faced intense suffering in Mecca.',
  },
  {
    key: '13:28',
    textUthmani:
      'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ',
    translation: 'Verily, in the remembrance of Allah do hearts find rest.',
    tafsir:
      'This verse presents a profound psychological truth — the human heart is restless until it finds its anchor in the remembrance of its Creator. The word "tuma\'ninah" (تَطْمَئِنُّ) denotes deep, settled tranquility — not just temporary relief. Ibn Kathir notes this is a divine prescription for the anxiety and unease endemic to human experience.',
  },
  {
    key: '39:53',
    textUthmani:
      'قُلْ يَٰعِبَادِىَ ٱلَّذِينَ أَسْرَفُوا۟ عَلَىٰٓ أَنفُسِهِمْ لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ ۚ إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا ۚ إِنَّهُۥ هُوَ ٱلْغَفُورُ ٱلرَّحِيمُ',
    translation:
      'Say, "O My servants who have transgressed against themselves, do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful."',
    tafsir:
      'This verse is described by scholars as one of the most hope-filled in the Quran. Allah addresses those who have exceeded their own limits — "asrafoo ala anfusihim" — with tenderness, calling them "My servants." The promise is sweeping: all sins, without exception, can be forgiven through sincere repentance. Despair itself is warned against, as it is a form of limiting the infinite mercy of Allah.',
  },
  {
    key: '50:16',
    textUthmani:
      'وَلَقَدْ خَلَقْنَا ٱلْإِنسَٰنَ وَنَعْلَمُ مَا تُوَسْوِسُ بِهِۦ نَفْسُهُۥ ۖ وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ ٱلْوَرِيدِ',
    translation:
      'And We have already created man and know what his soul whispers to him, and We are closer to him than [his] jugular vein.',
    tafsir:
      'This verse establishes the intimacy of divine awareness. The jugular vein — the vessel that sustains physical life — is used as a measure of closeness. Allah knows not only our actions but the whispers of the nafs, the subtle movements of desire and doubt before they become words or deeds. Scholars note this closeness is first a statement of divine knowledge (muraqabah), and second an assurance of divine accompaniment that dissolves loneliness.',
  },
  {
    key: '2:153',
    textUthmani:
      'يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ',
    translation:
      'O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.',
    tafsir:
      'The verb isti\'anu (seek help) takes both patience and prayer together as its object — they are paired tools, not sequential ones. Patience alone can become grim endurance; prayer alone can become emotional release without lasting change. Together, they produce a qualitatively different capacity to endure. The reward — divine accompaniment, "Allah is with the patient" — uses the same particle (ma\'a) as Surah Al-Inshirah, indicating presence alongside, not merely after.',
  },
  {
    key: '3:173',
    textUthmani:
      'ٱلَّذِينَ قَالَ لَهُمُ ٱلنَّاسُ إِنَّ ٱلنَّاسَ قَدْ جَمَعُوا۟ لَكُمْ فَٱخْشَوْهُمْ فَزَادَهُمْ إِيمَٰنًا وَقَالُوا۟ حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ',
    translation:
      'Those to whom hypocrites said, "Indeed, the people have gathered against you, so fear them." But it [only] increased them in faith, and they said, "Sufficient for us is Allah, and [He is] the best Disposer of affairs."',
    tafsir:
      'This verse describes a psychological act of resistance under threat. The news was designed to produce fear; instead it produced increased faith — fa-zaadahum imaanan, "it only increased them." The formula hasbunallah wa ni\'ma al-wakeel was reportedly said by Ibrahim when thrown into the fire and by the Prophet at Hudaybiyyah. It does not deny the reality of the threat; it affirms which entity ultimately governs outcomes.',
  },
  {
    key: '25:63',
    textUthmani:
      'وَعِبَادُ ٱلرَّحْمَٰنِ ٱلَّذِينَ يَمْشُونَ عَلَى ٱلْأَرْضِ هَوْنًا وَإِذَا خَاطَبَهُمُ ٱلْجَٰهِلُونَ قَالُوا۟ سَلَٰمًا',
    translation:
      'And the servants of the Most Merciful are those who walk upon the earth easily, and when the ignorant address them [harshly], they say [words of] peace.',
    tafsir:
      'The very first quality of the ibad al-Rahman is how they walk. Hawnan (هوناً) means easy, gentle, humble, unhurried — the opposite of both arrogance and anxiety. The Prophet is described as walking with purpose but without haste, as if descending a gentle slope. Scholars note that the body mirrors the nafs: a hurried, tense gait reflects an inner state of one who does not trust that things are held. The response to harshness — "peace" — is not passivity but mastery of the self.',
  },
  {
    key: '65:3',
    textUthmani:
      'وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥٓ ۚ إِنَّ ٱللَّهَ بَٰلِغُ أَمْرِهِۦ ۚ قَدْ جَعَلَ ٱللَّهُ لِكُلِّ شَىْءٍ قَدْرًا',
    translation:
      'And whoever relies upon Allah — then He is sufficient for him. Indeed, Allah will accomplish His purpose. Allah has already set for everything a decreed extent.',
    tafsir:
      'Tawakkul (توكل) — reliance on Allah — is not passive resignation but active trust combined with taking all available means. The verse promises that Allah is "sufficient" (hasbuh) for the one who truly relies on Him, meaning He handles what that person cannot. The final clause reminds us that everything has a divinely decreed measure, bringing peace to uncertainty.',
  },
]
