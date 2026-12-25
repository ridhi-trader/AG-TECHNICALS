/* AG Buddy: a small gold AI orb that roams the page, flies next to what you are looking at and says something short.
 * Cheap: one fixed element, transform-only movement, timers (no per-frame loop). Tap it to open the AG Assistant. */
(function () {
  if (window.__agBuddy) return;
  var p = location.pathname.toLowerCase();
  if (/admin|troublepie|secure-view|pay|login|checkout|signup/.test(p)) return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var SS = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  if (SS.get('ag_buddy_off')) return;
  window.__agBuddy = 1;

  var T = {"hg":{"g":"Hi! Main AG Buddy. Kuch pucho to mujhe click karo.","bt":"Tour karao","bg":"Khelo","nx":"Aage →","bn":"Band","kt":"Khatam","s0":"Live chart yahan hai. Apna indicator lagana ho to Pro Chart kholo.","s1":"Tools, courses, websites aur apps. Sab yahin hai.","s2":"Is card pe click karke andar dekho.","s3":"Koi sawaal? Yahan jawab mil jayega.","s4":"Hum sirf software aur education dete hain. Koi advice nahi.","s5":"Kuch samajh na aaye to mujhe click karo.","q0":"Custom indicator chahiye? Mujhe click karo, batao kaisi lines chahiye.","q1":"Main yahin ghoom raha hoon. Kuch bhi pucho!","q2":"Website ya tool banwana hai? Bas ek click.","pk":"Pakad ke dikhao? Main bhaagunga!","tq":"Site ghoomni hai? Main dikhata hoon.","wk":"Oho, jaag gaya!","tn":"Is page pe dikhane ko kuch khaas nahi. Home page pe tour karte hain!","te":"Tour khatam! Kuch pucho to mujhe click karo.","gt":"Mujhe tap karo, pakad ke dikhao!","gm":"Pakad ke dikhao! Mouse paas laoge to main bhaagunga.","cg":"Pakad liya! Shabaash 🎉","wn":"Main jeet gaya! Phir khelte hain?","t0":"Ye AG Technicals hai. Trading ke software tools aur education, ek jagah.","t1":"Ye live chart hai. Pro Chart me apne indicator bhi laga sakte ho.","t2":"Yahan tools, courses, websites aur apps hain. Kisi card pe click karo.","t3":"Aam sawaal aur jawab yahan milenge.","t4":"Hum sirf software aur education dete hain. Koi advice ya signal nahi."},"en":{"g":"Hi! I am AG Buddy. Click me to ask anything.","bt":"Take a tour","bg":"Play","nx":"Next →","bn":"Close","kt":"Done","s0":"Live chart is here. Open Pro Chart to add your own indicator.","s1":"Tools, courses, websites and apps. Everything is here.","s2":"Click this card to look inside.","s3":"Any question? Answers are here.","s4":"We only provide software and education. No advice.","s5":"Not clear? Click me.","q0":"Want a custom indicator? Click me and tell me what lines you want.","q1":"I'm just roaming here. Ask me anything!","q2":"Want a website or tool built? Just one click.","pk":"Think you can catch me? I will run!","tq":"Want to see the site? I will show you.","wk":"Oh, I woke up!","tn":"Nothing special to show on this page. Let us tour the home page!","te":"Tour done! Click me if you have questions.","gt":"Tap me, try to catch me!","gm":"Try to catch me! I will run when your mouse gets close.","cg":"Caught me! Well done 🎉","wn":"I won! Play again?","t0":"This is AG Technicals. Trading software tools and education, in one place.","t1":"This is the live chart. You can also add your own indicators in Pro Chart.","t2":"Tools, courses, websites and apps are here. Click any card.","t3":"Common questions and answers are here.","t4":"We only provide software and education. No advice or signals."},"hi":{"g":"नमस्ते! मैं AG Buddy हूँ। कुछ पूछना हो तो मुझे क्लिक करो।","bt":"टूर कराओ","bg":"खेलो","nx":"आगे →","bn":"बंद","kt":"खत्म","s0":"लाइव चार्ट यहाँ है। अपना इंडिकेटर लगाना हो तो Pro Chart खोलो।","s1":"टूल्स, कोर्स, वेबसाइट और ऐप्स। सब यहीं है।","s2":"इस कार्ड पर क्लिक करके अंदर देखो।","s3":"कोई सवाल? जवाब यहाँ मिल जाएगा।","s4":"हम सिर्फ़ सॉफ़्टवेयर और एजुकेशन देते हैं। कोई सलाह नहीं।","s5":"कुछ समझ न आए तो मुझे क्लिक करो।","q0":"कस्टम इंडिकेटर चाहिए? मुझे क्लिक करो, बताओ कैसी लाइन्स चाहिए।","q1":"मैं यहीं घूम रहा हूँ। कुछ भी पूछो!","q2":"वेबसाइट या टूल बनवाना है? बस एक क्लिक।","pk":"पकड़ के दिखाओ? मैं भागूँगा!","tq":"साइट घूमनी है? मैं दिखाता हूँ।","wk":"ओहो, जाग गया!","tn":"इस पेज पर दिखाने को कुछ खास नहीं। होम पेज पर टूर करते हैं!","te":"टूर खत्म! कुछ पूछना हो तो मुझे क्लिक करो।","gt":"मुझे टैप करो, पकड़ के दिखाओ!","gm":"पकड़ के दिखाओ! माउस पास लाओगे तो मैं भागूँगा।","cg":"पकड़ लिया! शाबाश 🎉","wn":"मैं जीत गया! फिर खेलें?","t0":"यह AG Technicals है। ट्रेडिंग के सॉफ़्टवेयर टूल्स और एजुकेशन, एक जगह।","t1":"यह लाइव चार्ट है। Pro Chart में अपने इंडिकेटर भी लगा सकते हो।","t2":"यहाँ टूल्स, कोर्स, वेबसाइट और ऐप्स हैं। किसी भी कार्ड पर क्लिक करो।","t3":"आम सवाल और जवाब यहाँ मिलेंगे।","t4":"हम सिर्फ़ सॉफ़्टवेयर और एजुकेशन देते हैं। कोई सलाह या सिग्नल नहीं।"},"mr":{"g":"नमस्कार! मी AG Buddy आहे. काही विचारायचं असेल तर मला क्लिक करा.","bt":"टूर दाखवा","bg":"खेळा","nx":"पुढे →","bn":"बंद","kt":"संपले","s0":"लाइव्ह चार्ट इथे आहे. स्वतःचा इंडिकेटर लावायचा असेल तर Pro Chart उघडा.","s1":"टूल्स, कोर्सेस, वेबसाइट्स आणि ॲप्स. सगळं इथेच आहे.","s2":"या कार्डवर क्लिक करून आत पहा.","s3":"काही प्रश्न आहे? उत्तर इथे मिळेल.","s4":"आम्ही फक्त सॉफ्टवेअर आणि शिक्षण देतो. कोणताही सल्ला नाही.","s5":"काही समजलं नाही तर मला क्लिक करा.","q0":"कस्टम इंडिकेटर हवा आहे? मला क्लिक करा, कशा लाइन्स हव्यात ते सांगा.","q1":"मी इथेच फिरतोय. काहीही विचारा!","q2":"वेबसाइट किंवा टूल बनवायचं आहे? फक्त एक क्लिक.","pk":"मला पकडून दाखवा? मी पळेन!","tq":"साइट पाहायची आहे? मी दाखवतो.","wk":"अरे, जागा झालो!","tn":"या पेजवर दाखवण्यासारखं विशेष काही नाही. होम पेजवर टूर करूया!","te":"टूर संपला! काही विचारायचं असेल तर मला क्लिक करा.","gt":"मला टॅप करा, पकडून दाखवा!","gm":"पकडून दाखवा! माउस जवळ आणलात तर मी पळेन.","cg":"पकडलं! शाबास 🎉","wn":"मी जिंकलो! पुन्हा खेळायचं?","t0":"हे AG Technicals आहे. ट्रेडिंगसाठी सॉफ्टवेअर टूल्स आणि शिक्षण, एकाच ठिकाणी.","t1":"हा लाइव्ह चार्ट आहे. Pro Chart मध्ये स्वतःचे इंडिकेटरही लावता येतात.","t2":"इथे टूल्स, कोर्सेस, वेबसाइट्स आणि ॲप्स आहेत. कोणत्याही कार्डवर क्लिक करा.","t3":"नेहमीचे प्रश्न आणि उत्तरे इथे मिळतील.","t4":"आम्ही फक्त सॉफ्टवेअर आणि शिक्षण देतो. कोणताही सल्ला किंवा सिग्नल नाही."},"gu":{"g":"નમસ્તે! હું AG Buddy છું. કંઈ પૂછવું હોય તો મને ક્લિક કરો.","bt":"ટૂર કરાવો","bg":"રમો","nx":"આગળ →","bn":"બંધ","kt":"પૂરું","s0":"લાઇવ ચાર્ટ અહીં છે. પોતાનો ઇન્ડિકેટર લગાવવો હોય તો Pro Chart ખોલો.","s1":"ટૂલ્સ, કોર્સ, વેબસાઇટ અને એપ્સ. બધું અહીં જ છે.","s2":"આ કાર્ડ પર ક્લિક કરીને અંદર જુઓ.","s3":"કોઈ સવાલ? જવાબ અહીં મળી જશે.","s4":"અમે માત્ર સોફ્ટવેર અને શિક્ષણ આપીએ છીએ. કોઈ સલાહ નથી.","s5":"કંઈ સમજાય નહીં તો મને ક્લિક કરો.","q0":"કસ્ટમ ઇન્ડિકેટર જોઈએ છે? મને ક્લિક કરો, કેવી લાઇન્સ જોઈએ તે કહો.","q1":"હું અહીં જ ફરું છું. કંઈ પણ પૂછો!","q2":"વેબસાઇટ કે ટૂલ બનાવડાવવું છે? બસ એક ક્લિક.","pk":"મને પકડી બતાવો? હું ભાગીશ!","tq":"સાઇટ જોવી છે? હું બતાવું.","wk":"અરે, જાગી ગયો!","tn":"આ પેજ પર બતાવવા જેવું ખાસ કંઈ નથી. હોમ પેજ પર ટૂર કરીએ!","te":"ટૂર પૂરી! કંઈ પૂછવું હોય તો મને ક્લિક કરો.","gt":"મને ટેપ કરો, પકડી બતાવો!","gm":"પકડી બતાવો! માઉસ નજીક લાવશો તો હું ભાગીશ.","cg":"પકડી લીધો! શાબાશ 🎉","wn":"હું જીતી ગયો! ફરી રમીએ?","t0":"આ AG Technicals છે. ટ્રેડિંગ માટે સોફ્ટવેર ટૂલ્સ અને શિક્ષણ, એક જ જગ્યાએ.","t1":"આ લાઇવ ચાર્ટ છે. Pro Chart માં પોતાના ઇન્ડિકેટર પણ લગાવી શકો છો.","t2":"અહીં ટૂલ્સ, કોર્સ, વેબસાઇટ અને એપ્સ છે. કોઈપણ કાર્ડ પર ક્લિક કરો.","t3":"સામાન્ય સવાલ-જવાબ અહીં મળશે.","t4":"અમે માત્ર સોફ્ટવેર અને શિક્ષણ આપીએ છીએ. કોઈ સલાહ કે સિગ્નલ નહીં."},"pa":{"g":"ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ AG Buddy ਹਾਂ। ਕੁਝ ਪੁੱਛਣਾ ਹੋਵੇ ਤਾਂ ਮੈਨੂੰ ਕਲਿੱਕ ਕਰੋ।","bt":"ਟੂਰ ਕਰਵਾਓ","bg":"ਖੇਡੋ","nx":"ਅੱਗੇ →","bn":"ਬੰਦ","kt":"ਖ਼ਤਮ","s0":"ਲਾਈਵ ਚਾਰਟ ਇੱਥੇ ਹੈ। ਆਪਣਾ ਇੰਡੀਕੇਟਰ ਲਾਉਣਾ ਹੋਵੇ ਤਾਂ Pro Chart ਖੋਲ੍ਹੋ।","s1":"ਟੂਲ, ਕੋਰਸ, ਵੈੱਬਸਾਈਟਾਂ ਤੇ ਐਪਸ। ਸਭ ਕੁਝ ਇੱਥੇ ਹੀ ਹੈ।","s2":"ਇਸ ਕਾਰਡ ਤੇ ਕਲਿੱਕ ਕਰਕੇ ਅੰਦਰ ਵੇਖੋ।","s3":"ਕੋਈ ਸਵਾਲ? ਜਵਾਬ ਇੱਥੇ ਮਿਲ ਜਾਵੇਗਾ।","s4":"ਅਸੀਂ ਸਿਰਫ਼ ਸਾਫ਼ਟਵੇਅਰ ਤੇ ਸਿੱਖਿਆ ਦਿੰਦੇ ਹਾਂ। ਕੋਈ ਸਲਾਹ ਨਹੀਂ।","s5":"ਕੁਝ ਸਮਝ ਨਾ ਆਵੇ ਤਾਂ ਮੈਨੂੰ ਕਲਿੱਕ ਕਰੋ।","q0":"ਕਸਟਮ ਇੰਡੀਕੇਟਰ ਚਾਹੀਦਾ ਹੈ? ਮੈਨੂੰ ਕਲਿੱਕ ਕਰੋ, ਦੱਸੋ ਕਿਹੋ ਜਿਹੀਆਂ ਲਾਈਨਾਂ ਚਾਹੀਦੀਆਂ ਹਨ।","q1":"ਮੈਂ ਇੱਥੇ ਹੀ ਘੁੰਮ ਰਿਹਾ ਹਾਂ। ਕੁਝ ਵੀ ਪੁੱਛੋ!","q2":"ਵੈੱਬਸਾਈਟ ਜਾਂ ਟੂਲ ਬਣਵਾਉਣਾ ਹੈ? ਬੱਸ ਇੱਕ ਕਲਿੱਕ।","pk":"ਮੈਨੂੰ ਫੜ ਕੇ ਦਿਖਾਓ? ਮੈਂ ਭੱਜਾਂਗਾ!","tq":"ਸਾਈਟ ਵੇਖਣੀ ਹੈ? ਮੈਂ ਦਿਖਾਉਂਦਾ ਹਾਂ।","wk":"ਓਹੋ, ਜਾਗ ਪਿਆ!","tn":"ਇਸ ਪੇਜ ਤੇ ਦਿਖਾਉਣ ਲਈ ਖ਼ਾਸ ਕੁਝ ਨਹੀਂ। ਹੋਮ ਪੇਜ ਤੇ ਟੂਰ ਕਰੀਏ!","te":"ਟੂਰ ਖ਼ਤਮ! ਕੁਝ ਪੁੱਛਣਾ ਹੋਵੇ ਤਾਂ ਮੈਨੂੰ ਕਲਿੱਕ ਕਰੋ।","gt":"ਮੈਨੂੰ ਟੈਪ ਕਰੋ, ਫੜ ਕੇ ਦਿਖਾਓ!","gm":"ਫੜ ਕੇ ਦਿਖਾਓ! ਮਾਊਸ ਨੇੜੇ ਲਿਆਓਗੇ ਤਾਂ ਮੈਂ ਭੱਜਾਂਗਾ।","cg":"ਫੜ ਲਿਆ! ਸ਼ਾਬਾਸ਼ 🎉","wn":"ਮੈਂ ਜਿੱਤ ਗਿਆ! ਫਿਰ ਖੇਡੀਏ?","t0":"ਇਹ AG Technicals ਹੈ। ਟ੍ਰੇਡਿੰਗ ਲਈ ਸਾਫ਼ਟਵੇਅਰ ਟੂਲ ਤੇ ਸਿੱਖਿਆ, ਇੱਕੋ ਥਾਂ।","t1":"ਇਹ ਲਾਈਵ ਚਾਰਟ ਹੈ। Pro Chart ਵਿੱਚ ਆਪਣੇ ਇੰਡੀਕੇਟਰ ਵੀ ਲਾ ਸਕਦੇ ਹੋ।","t2":"ਇੱਥੇ ਟੂਲ, ਕੋਰਸ, ਵੈੱਬਸਾਈਟਾਂ ਤੇ ਐਪਸ ਹਨ। ਕਿਸੇ ਵੀ ਕਾਰਡ ਤੇ ਕਲਿੱਕ ਕਰੋ।","t3":"ਆਮ ਸਵਾਲ ਤੇ ਜਵਾਬ ਇੱਥੇ ਮਿਲਣਗੇ।","t4":"ਅਸੀਂ ਸਿਰਫ਼ ਸਾਫ਼ਟਵੇਅਰ ਤੇ ਸਿੱਖਿਆ ਦਿੰਦੇ ਹਾਂ। ਕੋਈ ਸਲਾਹ ਜਾਂ ਸਿਗਨਲ ਨਹੀਂ।"},"bn":{"g":"নমস্কার! আমি AG Buddy। কিছু জানতে চাইলে আমাকে ক্লিক করুন।","bt":"ট্যুর দেখান","bg":"খেলুন","nx":"পরের →","bn":"বন্ধ","kt":"শেষ","s0":"লাইভ চার্ট এখানে। নিজের ইন্ডিকেটর লাগাতে চাইলে Pro Chart খুলুন।","s1":"টুলস, কোর্স, ওয়েবসাইট আর অ্যাপ। সব এখানেই।","s2":"এই কার্ডে ক্লিক করে ভেতরে দেখুন।","s3":"কোনো প্রশ্ন? উত্তর এখানে পাবেন।","s4":"আমরা শুধু সফটওয়্যার আর শিক্ষা দিই। কোনো পরামর্শ নেই।","s5":"কিছু বুঝতে না পারলে আমাকে ক্লিক করুন।","q0":"কাস্টম ইন্ডিকেটর চান? আমাকে ক্লিক করুন, কেমন লাইন চান বলুন।","q1":"আমি এখানেই ঘুরছি। যা খুশি জিজ্ঞেস করুন!","q2":"ওয়েবসাইট বা টুল বানাতে চান? শুধু একটা ক্লিক।","pk":"আমাকে ধরে দেখাবেন? আমি পালাব!","tq":"সাইট ঘুরে দেখবেন? আমি দেখাচ্ছি।","wk":"ওহো, জেগে গেলাম!","tn":"এই পেজে দেখানোর মতো বিশেষ কিছু নেই। চলুন হোম পেজে ট্যুর করি!","te":"ট্যুর শেষ! কিছু জানতে চাইলে আমাকে ক্লিক করুন।","gt":"আমাকে ট্যাপ করুন, ধরে দেখান!","gm":"ধরে দেখান! মাউস কাছে আনলে আমি পালাব।","cg":"ধরে ফেলেছেন! সাবাশ 🎉","wn":"আমি জিতে গেছি! আবার খেলবেন?","t0":"এটা AG Technicals। ট্রেডিংয়ের সফটওয়্যার টুলস আর শিক্ষা, এক জায়গায়।","t1":"এটা লাইভ চার্ট। Pro Chart-এ নিজের ইন্ডিকেটরও লাগাতে পারেন।","t2":"এখানে টুলস, কোর্স, ওয়েবসাইট আর অ্যাপ আছে। যেকোনো কার্ডে ক্লিক করুন।","t3":"সাধারণ প্রশ্ন ও উত্তর এখানে পাবেন।","t4":"আমরা শুধু সফটওয়্যার আর শিক্ষা দিই। কোনো পরামর্শ বা সিগন্যাল নেই।"},"ta":{"g":"வணக்கம்! நான் AG Buddy. ஏதாவது கேட்க வேண்டுமா? என்னை கிளிக் செய்யுங்கள்.","bt":"சுற்றிக் காட்டு","bg":"விளையாடு","nx":"அடுத்து →","bn":"மூடு","kt":"முடிந்தது","s0":"லைவ் சார்ட் இங்கே உள்ளது. உங்கள் இண்டிகேட்டரை சேர்க்க Pro Chart-ஐ திறக்கவும்.","s1":"டூல்கள், படிப்புகள், இணையதளங்கள், ஆப்கள். எல்லாம் இங்கேயே.","s2":"இந்த கார்டை கிளிக் செய்து உள்ளே பாருங்கள்.","s3":"ஏதாவது கேள்வியா? பதில் இங்கே கிடைக்கும்.","s4":"நாங்கள் மென்பொருளும் கல்வியும் மட்டுமே வழங்குகிறோம். ஆலோசனை எதுவும் இல்லை.","s5":"புரியவில்லை என்றால் என்னை கிளிக் செய்யுங்கள்.","q0":"தனிப்பயன் இண்டிகேட்டர் வேண்டுமா? என்னை கிளிக் செய்து எந்த கோடுகள் வேண்டும் என்று சொல்லுங்கள்.","q1":"நான் இங்கேயே சுற்றிக்கொண்டிருக்கிறேன். எதையும் கேளுங்கள்!","q2":"இணையதளம் அல்லது டூல் உருவாக்க வேண்டுமா? ஒரு கிளிக் போதும்.","pk":"என்னைப் பிடித்துக் காட்டுங்கள்? நான் ஓடுவேன்!","tq":"தளத்தைச் சுற்றிப் பார்க்கவா? நான் காட்டுகிறேன்.","wk":"ஓ, எழுந்துவிட்டேன்!","tn":"இந்தப் பக்கத்தில் காட்ட சிறப்பாக எதுவும் இல்லை. முகப்புப் பக்கத்தில் சுற்றலாம்!","te":"சுற்றுப்பயணம் முடிந்தது! கேள்வி இருந்தால் என்னை கிளிக் செய்யுங்கள்.","gt":"என்னைத் தட்டுங்கள், பிடித்துக் காட்டுங்கள்!","gm":"பிடித்துக் காட்டுங்கள்! மவுஸ் அருகில் வந்தால் ஓடிவிடுவேன்.","cg":"பிடித்துவிட்டீர்கள்! சபாஷ் 🎉","wn":"நான் ஜெயித்துவிட்டேன்! மீண்டும் விளையாடலாமா?","t0":"இது AG Technicals. டிரேடிங் மென்பொருள் டூல்களும் கல்வியும், ஒரே இடத்தில்.","t1":"இது லைவ் சார்ட். Pro Chart-ல் உங்கள் இண்டிகேட்டர்களையும் சேர்க்கலாம்.","t2":"இங்கே டூல்கள், படிப்புகள், இணையதளங்கள், ஆப்கள் உள்ளன. எந்த கார்டையும் கிளிக் செய்யுங்கள்.","t3":"பொதுவான கேள்வி பதில்கள் இங்கே கிடைக்கும்.","t4":"நாங்கள் மென்பொருளும் கல்வியும் மட்டுமே வழங்குகிறோம். ஆலோசனை அல்லது சிக்னல் இல்லை."},"te":{"g":"నమస్తే! నేను AG Buddy. ఏదైనా అడగాలంటే నన్ను క్లిక్ చేయండి.","bt":"టూర్ చూపించు","bg":"ఆడండి","nx":"తర్వాత →","bn":"మూసివేయి","kt":"అయిపోయింది","s0":"లైవ్ చార్ట్ ఇక్కడ ఉంది. మీ ఇండికేటర్ పెట్టాలంటే Pro Chart తెరవండి.","s1":"టూల్స్, కోర్సులు, వెబ్‌సైట్లు, యాప్స్. అన్నీ ఇక్కడే.","s2":"ఈ కార్డ్‌పై క్లిక్ చేసి లోపల చూడండి.","s3":"ఏదైనా ప్రశ్న ఉందా? సమాధానం ఇక్కడ దొరుకుతుంది.","s4":"మేము సాఫ్ట్‌వేర్, విద్య మాత్రమే అందిస్తాం. ఎలాంటి సలహా ఇవ్వం.","s5":"అర్థం కాకపోతే నన్ను క్లిక్ చేయండి.","q0":"కస్టమ్ ఇండికేటర్ కావాలా? నన్ను క్లిక్ చేసి ఎలాంటి లైన్లు కావాలో చెప్పండి.","q1":"నేను ఇక్కడే తిరుగుతున్నాను. ఏదైనా అడగండి!","q2":"వెబ్‌సైట్ లేదా టూల్ చేయించాలా? ఒక్క క్లిక్ చాలు.","pk":"నన్ను పట్టుకుని చూపిస్తారా? నేను పరిగెడతా!","tq":"సైట్ చూడాలా? నేను చూపిస్తాను.","wk":"అయ్యో, నిద్ర లేచాను!","tn":"ఈ పేజీలో చూపించడానికి ప్రత్యేకంగా ఏమీ లేదు. హోమ్ పేజీలో టూర్ చేద్దాం!","te":"టూర్ అయిపోయింది! ఏదైనా అడగాలంటే నన్ను క్లిక్ చేయండి.","gt":"నన్ను ట్యాప్ చేయండి, పట్టుకుని చూపించండి!","gm":"పట్టుకుని చూపించండి! మౌస్ దగ్గరకు వస్తే నేను పరిగెడతా.","cg":"పట్టుకున్నారు! శభాష్ 🎉","wn":"నేను గెలిచాను! మళ్లీ ఆడదామా?","t0":"ఇది AG Technicals. ట్రేడింగ్ సాఫ్ట్‌వేర్ టూల్స్, విద్య, ఒకే చోట.","t1":"ఇది లైవ్ చార్ట్. Pro Chart లో మీ ఇండికేటర్లను కూడా పెట్టవచ్చు.","t2":"ఇక్కడ టూల్స్, కోర్సులు, వెబ్‌సైట్లు, యాప్స్ ఉన్నాయి. ఏ కార్డ్‌పైనైనా క్లిక్ చేయండి.","t3":"సాధారణ ప్రశ్నలు, సమాధానాలు ఇక్కడ ఉంటాయి.","t4":"మేము సాఫ్ట్‌వేర్, విద్య మాత్రమే అందిస్తాం. సలహా లేదా సిగ్నల్స్ ఇవ్వం."},"es":{"g":"¡Hola! Soy AG Buddy. Haz clic en mí para preguntar lo que quieras.","bt":"Haz el tour","bg":"Jugar","nx":"Siguiente →","bn":"Cerrar","kt":"Fin","s0":"Aquí está el gráfico en vivo. Abre Pro Chart para añadir tu propio indicador.","s1":"Herramientas, cursos, sitios web y apps. Todo está aquí.","s2":"Haz clic en esta tarjeta para ver dentro.","s3":"¿Alguna duda? Aquí encontrarás la respuesta.","s4":"Solo ofrecemos software y educación. Ningún consejo.","s5":"¿No entiendes algo? Haz clic en mí.","q0":"¿Quieres un indicador personalizado? Haz clic en mí y dime qué líneas necesitas.","q1":"Ando paseando por aquí. ¡Pregúntame lo que quieras!","q2":"¿Quieres un sitio web o una herramienta? Solo un clic.","pk":"¿A que no me atrapas? ¡Voy a correr!","tq":"¿Quieres recorrer el sitio? Yo te lo muestro.","wk":"¡Ay, me desperté!","tn":"No hay nada especial que mostrar en esta página. ¡Hagamos el tour en la página de inicio!","te":"¡Tour terminado! Haz clic en mí si tienes preguntas.","gt":"¡Tócame, a ver si me atrapas!","gm":"¡A ver si me atrapas! Si acercas el ratón, huiré.","cg":"¡Me atrapaste! Bien hecho 🎉","wn":"¡Gané! ¿Jugamos otra vez?","t0":"Esto es AG Technicals. Herramientas de software y educación para trading, en un solo lugar.","t1":"Este es el gráfico en vivo. En Pro Chart también puedes añadir tus propios indicadores.","t2":"Aquí hay herramientas, cursos, sitios web y apps. Haz clic en cualquier tarjeta.","t3":"Aquí encontrarás preguntas frecuentes y sus respuestas.","t4":"Solo ofrecemos software y educación. Sin consejos ni señales."},"ar":{"g":"مرحبًا! أنا AG Buddy. اضغط عليّ إذا أردت أن تسأل أي شيء.","bt":"جولة","bg":"العب","nx":"التالي ←","bn":"إغلاق","kt":"انتهى","s0":"الرسم البياني المباشر هنا. افتح Pro Chart لإضافة مؤشرك الخاص.","s1":"أدوات ودورات ومواقع وتطبيقات. كل شيء هنا.","s2":"اضغط على هذه البطاقة لترى ما بداخلها.","s3":"عندك سؤال؟ ستجد الجواب هنا.","s4":"نحن نقدّم البرمجيات والتعليم فقط. لا نقدّم أي نصائح.","s5":"لم تفهم شيئًا؟ اضغط عليّ.","q0":"تريد مؤشرًا مخصصًا؟ اضغط عليّ وأخبرني بالخطوط التي تريدها.","q1":"أتجوّل هنا. اسألني أي شيء!","q2":"تريد موقعًا أو أداة؟ نقرة واحدة فقط.","pk":"هل تستطيع الإمساك بي؟ سأهرب!","tq":"تريد جولة في الموقع؟ سأريك.","wk":"آه، استيقظت!","tn":"لا شيء مميز لعرضه في هذه الصفحة. لنقم بالجولة في الصفحة الرئيسية!","te":"انتهت الجولة! اضغط عليّ إذا كان لديك أسئلة.","gt":"المسني وحاول الإمساك بي!","gm":"حاول الإمساك بي! سأهرب إذا اقتربت بالفأرة.","cg":"أمسكت بي! أحسنت 🎉","wn":"لقد فزت! نلعب مرة أخرى؟","t0":"هذا AG Technicals. أدوات برمجية وتعليم للتداول في مكان واحد.","t1":"هذا هو الرسم البياني المباشر. يمكنك أيضًا إضافة مؤشراتك في Pro Chart.","t2":"هنا الأدوات والدورات والمواقع والتطبيقات. اضغط على أي بطاقة.","t3":"ستجد هنا الأسئلة الشائعة وأجوبتها.","t4":"نحن نقدّم البرمجيات والتعليم فقط. لا نصائح ولا إشارات."},"fr":{"g":"Salut ! Je suis AG Buddy. Clique sur moi pour poser une question.","bt":"Faire le tour","bg":"Jouer","nx":"Suivant →","bn":"Fermer","kt":"Terminé","s0":"Le graphique en direct est ici. Ouvre Pro Chart pour ajouter ton propre indicateur.","s1":"Outils, cours, sites web et applis. Tout est ici.","s2":"Clique sur cette carte pour voir à l'intérieur.","s3":"Une question ? La réponse est ici.","s4":"Nous proposons uniquement des logiciels et de la formation. Aucun conseil.","s5":"Tu ne comprends pas ? Clique sur moi.","q0":"Tu veux un indicateur sur mesure ? Clique sur moi et dis-moi quelles lignes tu veux.","q1":"Je me promène par ici. Demande-moi ce que tu veux !","q2":"Tu veux un site web ou un outil ? Un seul clic.","pk":"Tu crois pouvoir m'attraper ? Je vais courir !","tq":"Tu veux visiter le site ? Je te montre.","wk":"Oh, je me suis réveillé !","tn":"Rien de spécial à montrer sur cette page. Faisons le tour sur la page d'accueil !","te":"Visite terminée ! Clique sur moi si tu as des questions.","gt":"Touche-moi, essaie de m'attraper !","gm":"Essaie de m'attraper ! Je fuis si ta souris s'approche.","cg":"Attrapé ! Bravo 🎉","wn":"J'ai gagné ! On rejoue ?","t0":"Voici AG Technicals. Outils logiciels et formation pour le trading, au même endroit.","t1":"Voici le graphique en direct. Dans Pro Chart, tu peux aussi ajouter tes indicateurs.","t2":"Ici : outils, cours, sites web et applis. Clique sur une carte.","t3":"Les questions fréquentes et leurs réponses sont ici.","t4":"Nous proposons uniquement des logiciels et de la formation. Ni conseils ni signaux."},"de":{"g":"Hallo! Ich bin AG Buddy. Klick mich an, wenn du etwas fragen willst.","bt":"Tour starten","bg":"Spielen","nx":"Weiter →","bn":"Schließen","kt":"Fertig","s0":"Hier ist der Live-Chart. Öffne Pro Chart, um deinen eigenen Indikator hinzuzufügen.","s1":"Tools, Kurse, Websites und Apps. Alles ist hier.","s2":"Klick auf diese Karte, um hineinzuschauen.","s3":"Eine Frage? Die Antwort findest du hier.","s4":"Wir bieten nur Software und Weiterbildung an. Keine Beratung.","s5":"Etwas unklar? Klick mich an.","q0":"Du möchtest einen individuellen Indikator? Klick mich an und sag mir, welche Linien du brauchst.","q1":"Ich schwirre hier herum. Frag mich, was du willst!","q2":"Du willst eine Website oder ein Tool? Nur ein Klick.","pk":"Kannst du mich fangen? Ich laufe weg!","tq":"Soll ich dir die Seite zeigen?","wk":"Oh, ich bin aufgewacht!","tn":"Auf dieser Seite gibt es nichts Besonderes. Machen wir die Tour auf der Startseite!","te":"Tour beendet! Klick mich an, wenn du Fragen hast.","gt":"Tipp mich an und versuch, mich zu fangen!","gm":"Fang mich! Ich laufe weg, wenn deine Maus näher kommt.","cg":"Erwischt! Gut gemacht 🎉","wn":"Ich habe gewonnen! Nochmal spielen?","t0":"Das ist AG Technicals. Software-Tools und Weiterbildung fürs Trading an einem Ort.","t1":"Das ist der Live-Chart. In Pro Chart kannst du auch eigene Indikatoren hinzufügen.","t2":"Hier gibt es Tools, Kurse, Websites und Apps. Klick auf eine Karte.","t3":"Häufige Fragen und Antworten findest du hier.","t4":"Wir bieten nur Software und Weiterbildung an. Keine Beratung, keine Signale."},"pt":{"g":"Olá! Eu sou o AG Buddy. Clique em mim para perguntar qualquer coisa.","bt":"Fazer o tour","bg":"Jogar","nx":"Próximo →","bn":"Fechar","kt":"Concluir","s0":"O gráfico ao vivo está aqui. Abra o Pro Chart para adicionar seu próprio indicador.","s1":"Ferramentas, cursos, sites e apps. Tudo está aqui.","s2":"Clique neste cartão para ver por dentro.","s3":"Alguma dúvida? A resposta está aqui.","s4":"Oferecemos apenas software e educação. Nenhum conselho.","s5":"Não entendeu algo? Clique em mim.","q0":"Quer um indicador personalizado? Clique em mim e diga quais linhas você quer.","q1":"Estou passeando por aqui. Pergunte o que quiser!","q2":"Quer um site ou uma ferramenta? Só um clique.","pk":"Consegue me pegar? Eu vou correr!","tq":"Quer conhecer o site? Eu mostro.","wk":"Ah, acordei!","tn":"Não há nada de especial nesta página. Vamos fazer o tour na página inicial!","te":"Tour concluído! Clique em mim se tiver dúvidas.","gt":"Toque em mim e tente me pegar!","gm":"Tente me pegar! Eu fujo se o mouse chegar perto.","cg":"Me pegou! Parabéns 🎉","wn":"Eu ganhei! Jogamos de novo?","t0":"Este é o AG Technicals. Ferramentas de software e educação para trading, em um só lugar.","t1":"Este é o gráfico ao vivo. No Pro Chart você também pode adicionar seus indicadores.","t2":"Aqui estão ferramentas, cursos, sites e apps. Clique em qualquer cartão.","t3":"As perguntas frequentes e respostas estão aqui.","t4":"Oferecemos apenas software e educação. Sem conselhos nem sinais."},"ru":{"g":"Привет! Я AG Buddy. Нажми на меня, если хочешь что-то спросить.","bt":"Экскурсия","bg":"Играть","nx":"Дальше →","bn":"Закрыть","kt":"Готово","s0":"Вот живой график. Открой Pro Chart, чтобы добавить свой индикатор.","s1":"Инструменты, курсы, сайты и приложения. Всё здесь.","s2":"Нажми на эту карточку, чтобы заглянуть внутрь.","s3":"Есть вопрос? Ответ здесь.","s4":"Мы предлагаем только программы и обучение. Никаких советов.","s5":"Что-то непонятно? Нажми на меня.","q0":"Нужен индивидуальный индикатор? Нажми на меня и скажи, какие линии нужны.","q1":"Я тут гуляю. Спрашивай что угодно!","q2":"Нужен сайт или инструмент? Всего один клик.","pk":"Поймаешь меня? Я убегу!","tq":"Хочешь осмотреть сайт? Я покажу.","wk":"Ого, я проснулся!","tn":"На этой странице нет ничего особенного. Давай устроим экскурсию на главной!","te":"Экскурсия окончена! Нажми на меня, если есть вопросы.","gt":"Коснись меня и попробуй поймать!","gm":"Попробуй поймать! Я убегу, если мышь подойдёт близко.","cg":"Поймал! Молодец 🎉","wn":"Я победил! Сыграем ещё?","t0":"Это AG Technicals. Программные инструменты и обучение для трейдинга в одном месте.","t1":"Это живой график. В Pro Chart можно добавлять и свои индикаторы.","t2":"Здесь инструменты, курсы, сайты и приложения. Нажми на любую карточку.","t3":"Частые вопросы и ответы здесь.","t4":"Мы предлагаем только программы и обучение. Никаких советов и сигналов."},"ja":{"g":"こんにちは！AG Buddyです。聞きたいことがあれば私をクリックしてね。","bt":"ツアー開始","bg":"遊ぶ","nx":"次へ →","bn":"閉じる","kt":"完了","s0":"ライブチャートはここです。自分のインジケーターを追加するにはPro Chartを開いてください。","s1":"ツール、コース、ウェブサイト、アプリ。全部ここにあります。","s2":"このカードをクリックして中を見てみましょう。","s3":"質問がありますか？答えはここにあります。","s4":"私たちが提供するのはソフトウェアと教育だけです。助言はしません。","s5":"分からないことがあれば私をクリックしてね。","q0":"カスタムインジケーターが欲しいですか？私をクリックして、欲しいラインを教えてください。","q1":"ここをぶらぶらしています。何でも聞いてね！","q2":"ウェブサイトやツールを作りたいですか？クリック一つです。","pk":"私を捕まえられるかな？逃げるよ！","tq":"サイトを案内しましょうか？","wk":"わっ、起きた！","tn":"このページには特に紹介するものがありません。ホームページでツアーしましょう！","te":"ツアー終了！質問があれば私をクリックしてね。","gt":"私をタップして、捕まえてみて！","gm":"捕まえてみて！マウスが近づくと逃げるよ。","cg":"捕まった！やったね 🎉","wn":"私の勝ち！もう一回遊ぶ？","t0":"ここはAG Technicalsです。トレード用のソフトウェアツールと教育が一か所に。","t1":"これがライブチャートです。Pro Chartでは自分のインジケーターも追加できます。","t2":"ここにツール、コース、ウェブサイト、アプリがあります。好きなカードをクリックしてください。","t3":"よくある質問と答えはここにあります。","t4":"私たちが提供するのはソフトウェアと教育だけです。助言やシグナルはありません。"},"ko":{"g":"안녕하세요! 저는 AG Buddy예요. 궁금한 게 있으면 저를 클릭하세요.","bt":"투어 시작","bg":"게임하기","nx":"다음 →","bn":"닫기","kt":"완료","s0":"라이브 차트가 여기 있어요. 나만의 지표를 추가하려면 Pro Chart를 여세요.","s1":"도구, 강의, 웹사이트, 앱. 모두 여기 있어요.","s2":"이 카드를 클릭해서 안을 살펴보세요.","s3":"궁금한 게 있나요? 답은 여기 있어요.","s4":"저희는 소프트웨어와 교육만 제공합니다. 조언은 하지 않습니다.","s5":"이해가 안 되면 저를 클릭하세요.","q0":"맞춤 지표가 필요하세요? 저를 클릭하고 원하는 선을 알려주세요.","q1":"저는 여기를 돌아다니고 있어요. 뭐든 물어보세요!","q2":"웹사이트나 도구를 만들고 싶나요? 클릭 한 번이면 돼요.","pk":"저를 잡을 수 있을까요? 도망갈 거예요!","tq":"사이트를 둘러볼까요? 제가 보여드릴게요.","wk":"앗, 깼다!","tn":"이 페이지에는 보여드릴 게 별로 없어요. 홈페이지에서 투어해요!","te":"투어 끝! 질문이 있으면 저를 클릭하세요.","gt":"저를 탭해서 잡아보세요!","gm":"잡아보세요! 마우스가 가까이 오면 도망갈게요.","cg":"잡혔다! 잘했어요 🎉","wn":"제가 이겼어요! 다시 할까요?","t0":"여기는 AG Technicals예요. 트레이딩용 소프트웨어 도구와 교육이 한곳에 있어요.","t1":"이것은 라이브 차트예요. Pro Chart에서는 나만의 지표도 추가할 수 있어요.","t2":"여기에 도구, 강의, 웹사이트, 앱이 있어요. 아무 카드나 클릭하세요.","t3":"자주 묻는 질문과 답변이 여기 있어요.","t4":"저희는 소프트웨어와 교육만 제공합니다. 조언이나 시그널은 없습니다."},"zh":{"g":"你好！我是 AG Buddy。想问什么就点我吧。","bt":"开始导览","bg":"玩游戏","nx":"下一步 →","bn":"关闭","kt":"完成","s0":"实时图表在这里。想添加自己的指标，请打开 Pro Chart。","s1":"工具、课程、网站和应用，都在这里。","s2":"点击这张卡片，看看里面有什么。","s3":"有问题吗？答案就在这里。","s4":"我们只提供软件和教育，不提供任何建议。","s5":"没看懂？点我就行。","q0":"想要定制指标吗？点我，告诉我你想要什么线条。","q1":"我就在这里转悠。想问什么都可以！","q2":"想做网站或工具？只需点一下。","pk":"你能抓到我吗？我会跑的！","tq":"想逛逛网站吗？我来带你看。","wk":"哎呀，我醒了！","tn":"这个页面没什么特别要展示的。我们去首页导览吧！","te":"导览结束！有问题就点我。","gt":"点我一下，来抓我吧！","gm":"来抓我！鼠标靠近我就跑。","cg":"被你抓到了！真棒 🎉","wn":"我赢啦！再玩一次？","t0":"这里是 AG Technicals。交易软件工具和教育，尽在一处。","t1":"这是实时图表。在 Pro Chart 里还能添加你自己的指标。","t2":"这里有工具、课程、网站和应用。点任意卡片看看。","t3":"常见问题和解答都在这里。","t4":"我们只提供软件和教育，没有建议，也没有信号。"},"id":{"g":"Halo! Aku AG Buddy. Klik aku kalau mau bertanya apa saja.","bt":"Mulai tur","bg":"Main","nx":"Lanjut →","bn":"Tutup","kt":"Selesai","s0":"Grafik langsung ada di sini. Buka Pro Chart untuk menambahkan indikator sendiri.","s1":"Alat, kursus, situs web, dan aplikasi. Semua ada di sini.","s2":"Klik kartu ini untuk melihat isinya.","s3":"Ada pertanyaan? Jawabannya ada di sini.","s4":"Kami hanya menyediakan perangkat lunak dan edukasi. Tanpa saran.","s5":"Kurang paham? Klik aku.","q0":"Mau indikator khusus? Klik aku dan bilang garis seperti apa yang kamu mau.","q1":"Aku lagi jalan-jalan di sini. Tanya apa saja!","q2":"Mau dibuatkan situs web atau alat? Cukup satu klik.","pk":"Bisa menangkapku? Aku akan lari!","tq":"Mau keliling situs? Aku tunjukkan.","wk":"Oh, aku bangun!","tn":"Tidak ada yang istimewa di halaman ini. Yuk tur di halaman beranda!","te":"Tur selesai! Klik aku kalau ada pertanyaan.","gt":"Ketuk aku, coba tangkap aku!","gm":"Coba tangkap aku! Aku lari kalau mouse mendekat.","cg":"Tertangkap! Hebat 🎉","wn":"Aku menang! Main lagi?","t0":"Ini AG Technicals. Alat perangkat lunak dan edukasi trading di satu tempat.","t1":"Ini grafik langsung. Di Pro Chart kamu juga bisa menambahkan indikator sendiri.","t2":"Di sini ada alat, kursus, situs web, dan aplikasi. Klik kartu mana saja.","t3":"Pertanyaan umum dan jawabannya ada di sini.","t4":"Kami hanya menyediakan perangkat lunak dan edukasi. Tanpa saran atau sinyal."},"tr":{"g":"Merhaba! Ben AG Buddy. Bir şey sormak istersen bana tıkla.","bt":"Tura çık","bg":"Oyna","nx":"İleri →","bn":"Kapat","kt":"Bitti","s0":"Canlı grafik burada. Kendi göstergeni eklemek için Pro Chart'ı aç.","s1":"Araçlar, kurslar, web siteleri ve uygulamalar. Hepsi burada.","s2":"İçine bakmak için bu karta tıkla.","s3":"Sorun mu var? Cevap burada.","s4":"Yalnızca yazılım ve eğitim sunuyoruz. Tavsiye vermiyoruz.","s5":"Anlamadın mı? Bana tıkla.","q0":"Özel bir gösterge mi istiyorsun? Bana tıkla, hangi çizgileri istediğini söyle.","q1":"Burada dolaşıyorum. Ne istersen sor!","q2":"Web sitesi ya da araç mı yaptırmak istiyorsun? Tek tık yeter.","pk":"Beni yakalayabilir misin? Kaçacağım!","tq":"Siteyi gezmek ister misin? Ben göstereyim.","wk":"Oho, uyandım!","tn":"Bu sayfada gösterecek özel bir şey yok. Ana sayfada tur yapalım!","te":"Tur bitti! Sorun olursa bana tıkla.","gt":"Bana dokun, yakalamayı dene!","gm":"Yakalamayı dene! Fare yaklaşırsa kaçarım.","cg":"Yakaladın! Aferin 🎉","wn":"Ben kazandım! Tekrar oynayalım mı?","t0":"Burası AG Technicals. Trading için yazılım araçları ve eğitim, tek yerde.","t1":"Bu canlı grafik. Pro Chart'ta kendi göstergelerini de ekleyebilirsin.","t2":"Burada araçlar, kurslar, web siteleri ve uygulamalar var. Herhangi bir karta tıkla.","t3":"Sık sorulan sorular ve cevapları burada.","t4":"Yalnızca yazılım ve eğitim sunuyoruz. Tavsiye ya da sinyal yok."},"it":{"g":"Ciao! Sono AG Buddy. Cliccami per chiedere qualsiasi cosa.","bt":"Fai il tour","bg":"Gioca","nx":"Avanti →","bn":"Chiudi","kt":"Fine","s0":"Il grafico live è qui. Apri Pro Chart per aggiungere il tuo indicatore.","s1":"Strumenti, corsi, siti web e app. Tutto è qui.","s2":"Clicca su questa scheda per guardare dentro.","s3":"Hai una domanda? La risposta è qui.","s4":"Offriamo solo software e formazione. Nessun consiglio.","s5":"Non è chiaro? Cliccami.","q0":"Vuoi un indicatore personalizzato? Cliccami e dimmi quali linee vuoi.","q1":"Me ne vado in giro qui. Chiedimi quello che vuoi!","q2":"Vuoi un sito web o uno strumento? Basta un clic.","pk":"Riesci a prendermi? Scapperò!","tq":"Vuoi vedere il sito? Te lo mostro io.","wk":"Oh, mi sono svegliato!","tn":"In questa pagina non c'è nulla di speciale da mostrare. Facciamo il tour nella home!","te":"Tour finito! Cliccami se hai domande.","gt":"Toccami e prova a prendermi!","gm":"Prova a prendermi! Scappo se il mouse si avvicina.","cg":"Preso! Bravo 🎉","wn":"Ho vinto! Giochiamo ancora?","t0":"Questo è AG Technicals. Strumenti software e formazione per il trading, in un unico posto.","t1":"Questo è il grafico live. In Pro Chart puoi aggiungere anche i tuoi indicatori.","t2":"Qui ci sono strumenti, corsi, siti web e app. Clicca su una scheda qualsiasi.","t3":"Le domande frequenti e le risposte sono qui.","t4":"Offriamo solo software e formazione. Nessun consiglio né segnali."},"ur":{"g":"السلام علیکم! میں AG Buddy ہوں۔ کچھ پوچھنا ہو تو مجھ پر کلک کریں۔","bt":"ٹور کروائیں","bg":"کھیلیں","nx":"آگے ←","bn":"بند","kt":"ختم","s0":"لائیو چارٹ یہاں ہے۔ اپنا انڈیکیٹر لگانا ہو تو Pro Chart کھولیں۔","s1":"ٹولز، کورسز، ویب سائٹس اور ایپس۔ سب کچھ یہیں ہے۔","s2":"اس کارڈ پر کلک کر کے اندر دیکھیں۔","s3":"کوئی سوال؟ جواب یہاں مل جائے گا۔","s4":"ہم صرف سافٹ ویئر اور تعلیم فراہم کرتے ہیں۔ کوئی مشورہ نہیں۔","s5":"کچھ سمجھ نہ آئے تو مجھ پر کلک کریں۔","q0":"کسٹم انڈیکیٹر چاہیے؟ مجھ پر کلک کریں اور بتائیں کیسی لائنیں چاہئیں۔","q1":"میں یہیں گھوم رہا ہوں۔ کچھ بھی پوچھیں!","q2":"ویب سائٹ یا ٹول بنوانا ہے؟ بس ایک کلک۔","pk":"مجھے پکڑ کر دکھائیں؟ میں بھاگوں گا!","tq":"سائٹ دیکھنی ہے؟ میں دکھاتا ہوں۔","wk":"اوہو، جاگ گیا!","tn":"اس صفحے پر دکھانے کو کچھ خاص نہیں۔ ہوم پیج پر ٹور کرتے ہیں!","te":"ٹور ختم! کچھ پوچھنا ہو تو مجھ پر کلک کریں۔","gt":"مجھے ٹیپ کریں، پکڑ کر دکھائیں!","gm":"پکڑ کر دکھائیں! ماؤس قریب لائیں گے تو میں بھاگوں گا۔","cg":"پکڑ لیا! شاباش 🎉","wn":"میں جیت گیا! پھر کھیلیں؟","t0":"یہ AG Technicals ہے۔ ٹریڈنگ کے سافٹ ویئر ٹولز اور تعلیم، ایک جگہ۔","t1":"یہ لائیو چارٹ ہے۔ Pro Chart میں اپنے انڈیکیٹر بھی لگا سکتے ہیں۔","t2":"یہاں ٹولز، کورسز، ویب سائٹس اور ایپس ہیں۔ کسی بھی کارڈ پر کلک کریں۔","t3":"عام سوال اور جواب یہاں ملیں گے۔","t4":"ہم صرف سافٹ ویئر اور تعلیم فراہم کرتے ہیں۔ کوئی مشورہ یا سگنل نہیں۔"}};
  var LN = [["hg","Hinglish","Hinglish"],["en","English","English"],["hi","हिन्दी","Hindi"],["mr","मराठी","Marathi"],["gu","ગુજરાતી","Gujarati"],["pa","ਪੰਜਾਬੀ","Punjabi"],["bn","বাংলা","Bengali"],["ta","தமிழ்","Tamil"],["te","తెలుగు","Telugu"],["es","Español","Spanish"],["ar","العربية","Arabic"],["fr","Français","French"],["de","Deutsch","German"],["pt","Português","Portuguese"],["ru","Русский","Russian"],["ja","日本語","Japanese"],["ko","한국어","Korean"],["zh","中文","Chinese"],["id","Indonesia","Indonesian"],["tr","Türkçe","Turkish"],["it","Italiano","Italian"],["ur","اردو","Urdu"]];
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var lang = LS.get('ag_buddy_lang');
  if (!lang || !T[lang]) { lang = 'hg'; try { var sl = window.agSiteLang && window.agSiteLang().code; if (sl && T[sl]) lang = sl; else if (sl === 'zh-CN' || sl === 'zh-TW') lang = 'zh'; } catch (e) {} }
  function t(k) { return (T[lang] && T[lang][k]) || T.hg[k] || ''; }
  var STOPS = [
    { sel: '.chart-panel', k: 's0' }, { sel: '#services', k: 's1' }, { sel: '.prod-btn', k: 's2' },
    { sel: '.faq-item', k: 's3' }, { sel: '.disclaimer-box', k: 's4' }, { sel: 'h2', k: 's5' }
  ];
  var QK = ['q0', 'q1', 'q2'];

  function start() {
    var css = document.createElement('style');
    css.textContent =
      '#ag-buddy{position:fixed;left:0;top:0;width:66px;height:66px;z-index:9000;pointer-events:none;opacity:0;transform:translate3d(-80px,300px,0);transition:transform 1.5s cubic-bezier(.45,.05,.2,1),opacity .6s}' +
      '#ag-buddy.on{opacity:1}' +
      '#ag-buddy .bd{position:absolute;inset:0;pointer-events:auto;cursor:pointer;animation:agBuddyBob 2.8s ease-in-out infinite}' +
      '#ag-buddy svg{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55)) drop-shadow(0 0 12px rgba(245,197,66,.45))}' +
      '#ag-buddy .ey{transition:transform .12s linear}' +
      '#ag-buddy .bl{animation:agBuddyBlink 5s infinite;transform-origin:center;transform-box:fill-box}' +
      '#ag-buddy .ch{position:absolute;bottom:76px;left:50%;width:max-content;max-width:210px;transform:translateX(-50%) scale(.9);opacity:0;pointer-events:none;background:#0d0d0f;color:#f3f3f3;border:1px solid rgba(245,197,66,.6);border-radius:14px;padding:9px 26px 9px 12px;font:600 12.5px/1.4 Inter,system-ui,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.55);transition:opacity .3s,transform .3s}' +
      '#ag-buddy.say .ch{opacity:1;transform:translateX(-50%) scale(1);pointer-events:auto;cursor:pointer}' +
      '#ag-buddy.left .ch{left:0;transform:translateX(0) scale(.9)}#ag-buddy.left.say .ch{transform:translateX(0) scale(1)}' +
      '#ag-buddy.right .ch{left:auto;right:0;transform:translateX(0) scale(.9)}#ag-buddy.right.say .ch{transform:translateX(0) scale(1)}' +
      '#ag-buddy.low .ch{bottom:auto;top:76px}' +
      '#ag-buddy .ch button{position:absolute;top:3px;right:5px;background:none;border:0;color:#b8b3a6;font-size:13px;cursor:pointer;padding:2px 4px}' +
      '#ag-buddy .ch .ac{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap}#ag-buddy .ch .ac button{position:static;background:linear-gradient(135deg,#f5c542,#c9960c);color:#1a1204;border-radius:999px;padding:4px 11px;font:800 11px Inter,system-ui,sans-serif;cursor:pointer;border:0}' +
      '#ag-buddy.zz .bl{animation:none;transform:scaleY(.12)}#ag-buddy .zz{position:absolute;left:34px;top:-8px;font:800 13px Inter,sans-serif;color:#f5c542;opacity:0;pointer-events:none}' +
      '#ag-buddy.zz .zz{animation:agBuddyZ 2.4s ease-in infinite}#ag-buddy.zz .bd{animation-duration:5s}' +
      '#ag-buddy.hop .bd{animation:agBuddyHop .5s ease-out}' +
      '#ag-spot{position:fixed;z-index:8999;pointer-events:none;border-radius:18px;box-shadow:0 0 0 9999px rgba(0,0,0,.62),0 0 0 2px rgba(245,197,66,.7);opacity:0;transition:all .6s cubic-bezier(.45,.05,.2,1)}#ag-spot.on{opacity:1}' +
      '.ag-cf{position:fixed;z-index:9001;width:8px;height:8px;border-radius:2px;pointer-events:none;animation:agBuddyCf 1.1s ease-out forwards}' +
      '@keyframes agBuddyZ{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}100%{opacity:0;transform:translate(10px,-22px)}}' +
      '@keyframes agBuddyHop{0%{transform:translateY(0)}40%{transform:translateY(-22px) scale(1.12)}100%{transform:translateY(0)}}' +
      '@keyframes agBuddyCf{to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}' +
      '@keyframes agBuddyBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
      '@keyframes agBuddyBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}' +
      '#ag-buddy .lg{position:absolute;right:-7px;bottom:-3px;width:20px;height:20px;border-radius:50%;background:#0d0d0f;border:1px solid rgba(245,197,66,.75);color:#f5c542;font:700 11px/18px Inter,sans-serif;text-align:center;cursor:pointer;pointer-events:auto;padding:0}' +
      '#ag-lp{position:fixed;z-index:9002;display:none;grid-template-columns:repeat(3,auto);gap:5px;padding:8px;background:#0d0d0f;border:1px solid rgba(245,197,66,.6);border-radius:14px;box-shadow:0 10px 28px rgba(0,0,0,.55);max-height:min(300px,55vh);overflow-y:auto}#ag-lp.on{display:grid}' +
      '#ag-lp button{background:rgba(255,255,255,.06);color:#f3f3f3;border:1px solid rgba(255,255,255,.14);border-radius:9px;padding:5px 9px;font:600 12px Inter,system-ui,sans-serif;cursor:pointer}#ag-lp button.cur{background:linear-gradient(135deg,#f5c542,#c9960c);color:#1a1204;border-color:transparent}' +
      '@media(max-width:600px){#ag-lp{grid-template-columns:repeat(2,auto)}#ag-buddy{width:54px;height:54px}#ag-buddy .ch{max-width:170px;font-size:12px}}' +
      '@media (prefers-reduced-motion:reduce){#ag-buddy,#ag-buddy .bd,#ag-buddy .bl{animation:none !important;transition:none !important}}';
    document.head.appendChild(css);

    var el = document.createElement('div'); el.id = 'ag-buddy'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="bd" title="AG Assistant"><svg viewBox="0 0 48 48"><defs><radialGradient id="agbG" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#f5c542"/><stop offset="1" stop-color="#a97806"/></radialGradient></defs>' +
      '<circle cx="24" cy="25" r="20" fill="url(#agbG)"/><ellipse cx="17" cy="14" rx="7" ry="3.5" fill="#fff" opacity=".35"/>' +
      '<g class="bl"><g class="ey"><circle cx="17.5" cy="25" r="3.6" fill="#1a1204"/><circle cx="30.5" cy="25" r="3.6" fill="#1a1204"/></g></g>' +
      '<path d="M18 33q6 4.5 12 0" stroke="#1a1204" stroke-width="2" fill="none" stroke-linecap="round"/></svg></div>' +
      '<button type="button" class="lg notranslate" translate="no" aria-label="Language">&#127760;</button><span class="zz">z z</span><div class="ch"><span class="tx"></span><div class="ac"></div><button type="button" aria-label="Close" class="cx">✕</button></div>';
    document.body.appendChild(el);
    var chip = el.querySelector('.ch'), txt = chip.querySelector('.tx'), ac = chip.querySelector('.ac'), eyes = el.querySelector('.ey');
    var sleeping = false, touring = false, gaming = false, lastAct = Date.now();
    var x = -80, y = 300, say = 0, count = 0, timer = 0, on = true;

    function SZ() { return el.offsetWidth || 66; }
    function place(nx, ny) {
      var W = innerWidth, H = innerHeight, m = 8, sz = SZ();
      nx = Math.max(m, Math.min(W - sz - m, nx)); ny = Math.max(76, Math.min(H - sz - m, ny));
      // keep clear of the assistant button (bottom-right)
      if (nx > W - 120 && ny > H - 140) ny = H - 150;
      x = nx; y = ny; el.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
      el.classList.toggle('left', x < 110); el.classList.toggle('right', x > W - 230); el.classList.toggle('low', y < 150);
    }
    function speak(m, ms, acts, force) {
      if (!force && count >= 16) return; count++;
      txt.textContent = m; ac.textContent = '';
      (acts || []).forEach(function (a) { var b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; b.addEventListener('click', function (e) { e.stopPropagation(); a[1](); }); ac.appendChild(b); });
      el.classList.add('say'); clearTimeout(say);
      if (ms !== 0) say = setTimeout(function () { el.classList.remove('say'); }, ms || (acts && acts.length ? 6000 : 3000));
    }
    function hush() { clearTimeout(say); el.classList.remove('say'); }
    function visibleStops() {
      var out = [], H = innerHeight;
      STOPS.forEach(function (s) {
        var n = document.querySelector(s.sel); if (!n) return;
        var r = n.getBoundingClientRect();
        if (r.height > 0 && r.top > 60 && r.top < H - 160 && r.bottom > 120) out.push({ s: s, r: r });
      });
      return out;
    }
    function busy() {
      var a = document.getElementById('ag-ai-panel');
      return sleeping || touring || gaming || document.hidden || (window.agAI && window.agAI.open) || (a && a.classList.contains('ag-open')) ||
        document.querySelector('.modal-overlay.open') || document.querySelector('#ag-nudge.on') || document.querySelector('#ag-lp.on');
    }
    var lastStop = -1, qi = 0;
    function act() {
      if (!on) return;
      if (!busy()) {
        var vs = visibleStops(), pick = null;
        if (vs.length && Math.random() < .75) { pick = vs[Math.floor(Math.random() * vs.length)]; if (pick.s.sel === lastStop && vs.length > 1) pick = vs[0]; }
        if (pick) {
          lastStop = pick.s.sel; var r = pick.r;
          var nx = r.left > 100 ? r.left - SZ() - 12 : r.right + 12;
          place(nx, r.top + Math.min(24, r.height / 3));
          setTimeout(function () { if (!busy()) speak(t(pick.s.k)); }, reduce ? 0 : 1600);
        } else {
          place(Math.random() < .5 ? 14 + Math.random() * 120 : innerWidth - 150 - Math.random() * 120, 110 + Math.random() * (innerHeight - 330));
          if (Math.random() < .5) setTimeout(function () {
            if (busy()) return;
            var r = Math.random();
            if (r < .3) speak(t('pk'), 0, [[t('bg'), game]]);
            else if (r < .55) speak(t('tq'), 0, [[t('bt'), tour]]);
            else speak(t(QK[qi++ % QK.length]));
          }, 1600);
        }
      }
      timer = setTimeout(act, 8000 + Math.random() * 5000);
    }
    /* language picker: own list of languages the buddy can speak; remembered; also sets the assistant reply language */
    var lp = document.createElement('div'); lp.id = 'ag-lp'; lp.className = 'notranslate'; lp.setAttribute('translate', 'no'); document.body.appendChild(lp);
    LN.forEach(function (l) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-c', l[0]); b.textContent = l[1]; lp.appendChild(b); });
    function markLang() {
      chip.dir = (lang === 'ar' || lang === 'ur') ? 'rtl' : 'ltr';
      Array.prototype.forEach.call(lp.children, function (b) { b.classList.toggle('cur', b.getAttribute('data-c') === lang); });
    }
    function setLang(c) {
      if (!T[c]) return; lang = c; LS.set('ag_buddy_lang', c); markLang(); lp.classList.remove('on');
      try { if (window.agAI && window.agAI.setLang) { var nm = ''; LN.forEach(function (l) { if (l[0] === c) nm = l[2]; }); window.agAI.setLang(nm); var sel = document.getElementById('ag-ai-lang'); if (sel) sel.value = nm; } } catch (e) {}
      el.classList.add('hop'); setTimeout(function () { el.classList.remove('hop'); }, 600);
      speak(t('g'), 7000, [[t('bt'), tour], [t('bg'), game]], true);
    }
    function openLp(e) {
      e.stopPropagation();
      if (lp.classList.contains('on')) { lp.classList.remove('on'); return; }
      hush(); markLang(); lp.classList.add('on');
      var w = lp.offsetWidth, h = lp.offsetHeight, W = innerWidth, H = innerHeight;
      var lx = Math.max(8, Math.min(W - w - 8, x + SZ() / 2 - w / 2)), ly = y > h + 20 ? y - h - 10 : Math.min(H - h - 8, y + SZ() + 12);
      lp.style.left = lx + 'px'; lp.style.top = ly + 'px';
    }
    el.querySelector('.lg').addEventListener('click', openLp);
    lp.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest ? e.target.closest('button[data-c]') : null; if (b) setLang(b.getAttribute('data-c')); });
    document.addEventListener('click', function () { lp.classList.remove('on'); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') lp.classList.remove('on'); });
    markLang();
    window.agBuddyLang = setLang;

    /* follow the reader: when scrolling stops, fly to what is now on screen */
    var scT = 0, lastFollow = 0;
    function follow() {
      if (!on || busy() || Date.now() - lastFollow < 2500) return;
      lastFollow = Date.now();
      var vs = visibleStops(), pick = null;
      if (vs.length) { pick = vs[Math.floor(Math.random() * vs.length)]; if (pick.s.sel === lastStop && vs.length > 1) pick = vs[0]; }
      if (pick) { lastStop = pick.s.sel; var r = pick.r; place(r.left > 100 ? r.left - SZ() - 12 : r.right + 12, r.top + Math.min(24, r.height / 3)); }
      else place(Math.random() < .5 ? 14 + Math.random() * 100 : innerWidth - SZ() - 20 - Math.random() * 100, innerHeight * (.4 + Math.random() * .3));
    }
    addEventListener('scroll', function () { clearTimeout(scT); scT = setTimeout(follow, 700); }, { passive: true });

    var pe = el.querySelector('.bd'), touch = !matchMedia('(hover:hover)').matches;

    /* sleeping: no activity for a while -> eyes close, z z; any movement wakes it */
    function sleep() { if (sleeping || touring || gaming || busy()) return; sleeping = true; hush(); el.classList.add('zz'); }
    function wake() { if (!sleeping) return; sleeping = false; el.classList.remove('zz'); el.classList.add('hop'); setTimeout(function () { el.classList.remove('hop'); }, 600); speak(t('wk'), 3000, null, true); }
    ['mousemove', 'keydown', 'scroll', 'touchstart', 'pointerdown'].forEach(function (ev) { addEventListener(ev, function () { lastAct = Date.now(); if (sleeping) wake(); }, { passive: true }); });
    setInterval(function () { if (!sleeping && !touring && !gaming && Date.now() - lastAct > 45000) sleep(); }, 5000);

    /* tour: spotlight + buddy flies through the main parts of this page */
    var spot = null, tourList = [], tIdx = 0;
    var TOUR = [['.hero', 't0'], ['.chart-panel', 't1'], ['#services', 't2'], ['.faq-item', 't3'], ['.disclaimer-box', 't4']];
    function spotAt(n) {
      var r = n.getBoundingClientRect(), h = Math.min(r.height, innerHeight - 140);
      spot.style.left = (r.left - 8) + 'px'; spot.style.top = (r.top - 8) + 'px'; spot.style.width = (r.width + 16) + 'px'; spot.style.height = (h + 16) + 'px';
      return r;
    }
    function tourStep() {
      var n = tourList[tIdx]; if (!n) return endTour(true);
      n.n.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setTimeout(function () {
        if (!touring) return;
        var r = spotAt(n.n); spot.classList.add('on');
        if (r.left > SZ() + 24) place(r.left - SZ() - 12, Math.max(84, r.top + 8)); else place(r.left + 8, Math.max(84, r.top - SZ() - 6));
        var last = tIdx === tourList.length - 1;
        setTimeout(function () { if (touring) speak(t(n.m), 0, [[last ? t('kt') : t('nx'), function () { tIdx++; tourStep(); }], [t('bn'), function () { endTour(false); }]], true); }, reduce ? 0 : 1500);
      }, reduce ? 50 : 750);
    }
    function tour() {
      if (touring) return; hush();
      tourList = []; TOUR.forEach(function (t) { var n = document.querySelector(t[0]); if (n && n.getBoundingClientRect().height > 20) tourList.push({ n: n, m: t[1] }); });
      if (!tourList.length) { speak(t('tn'), 3000, null, true); return; }
      touring = true; tIdx = 0; spot = document.createElement('div'); spot.id = 'ag-spot'; document.body.appendChild(spot);
      tourStep();
    }
    function endTour(done) {
      if (!touring) return; touring = false; hush();
      if (spot) { spot.classList.remove('on'); var sp = spot; spot = null; setTimeout(function () { sp.remove(); }, 700); }
      if (done) speak(t('te'), 3000, null, true);
    }
    addEventListener('keydown', function (e) { if (e.key === 'Escape') endTour(false); });
    addEventListener('scroll', function () { if (touring && spot && tourList[tIdx]) spotAt(tourList[tIdx].n); }, { passive: true });

    /* catch-me game: it dodges when the pointer comes close (taps on touch); caught -> confetti */
    var dodges = 0, lastDodge = 0, gameT = 0;
    function dodge() {
      lastDodge = Date.now(); dodges++;
      var W = innerWidth, H = innerHeight;
      place(20 + Math.random() * (W - 110), 100 + Math.random() * (H - 260));
    }
    function confetti() {
      var cx = x + SZ() / 2, cy = y + SZ() / 2, cols = ['#f5c542', '#ffe38a', '#c9960c', '#fff', '#e8b84b'];
      for (var i = 0; i < 18; i++) {
        var c = document.createElement('i'); c.className = 'ag-cf'; c.style.left = cx + 'px'; c.style.top = cy + 'px'; c.style.background = cols[i % cols.length];
        c.style.setProperty('--dx', (Math.random() * 180 - 90) + 'px'); c.style.setProperty('--dy', (Math.random() * 170 - 110) + 'px'); c.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
        document.body.appendChild(c); setTimeout((function (n) { return function () { n.remove(); }; })(c), 1200);
      }
    }
    function endGame() { gaming = false; clearTimeout(gameT); el.style.transitionDuration = ''; }
    function caught() {
      endGame(); confetti(); el.classList.add('hop'); setTimeout(function () { el.classList.remove('hop'); }, 600);
      speak(t('cg'), 3000, null, true);
    }
    function game() {
      if (gaming || touring) return; hush(); gaming = true; dodges = 0;
      el.style.transitionDuration = '.45s,.6s';
      speak(t(touch ? 'gt' : 'gm'), 3000, null, true);
      gameT = setTimeout(function () { if (gaming) { endGame(); speak(t('wn'), 4500, [[t('bg'), game]], true); } }, 28000);
    }
    addEventListener('pointermove', function (e) {
      if (!gaming || touch || dodges >= 5 || Date.now() - lastDodge < 650) return;
      if (Math.hypot(e.clientX - (x + SZ() / 2), e.clientY - (y + SZ() / 2)) < 110) dodge();
    }, { passive: true });
    window.agBuddyTour = tour; window.agBuddyGame = game;

    pe.addEventListener('click', function () {
      if (sleeping) { wake(); return; }
      if (gaming) { if (touch && dodges < 2) { dodge(); return; } caught(); return; }
      if (touring) return;
      try { if (window.agAI && !window.agAI.open) window.agAI.toggle(); } catch (e) {} el.classList.remove('say');
    });
    chip.addEventListener('click', function (e) {
      if (e.target.classList.contains('cx')) { e.stopPropagation(); on = false; clearTimeout(timer); endTour(false); endGame(); SS.set('ag_buddy_off', '1'); el.classList.remove('on', 'say'); setTimeout(function () { el.remove(); }, 700); return; }
      if (e.target.tagName === 'BUTTON' || touring || gaming) return;
      try { if (window.agAI && !window.agAI.open) window.agAI.toggle(); } catch (err) {}
      el.classList.remove('say');
    });
    // eyes follow the pointer (mouse only, throttled)
    if (matchMedia('(hover:hover)').matches && !reduce) {
      var raf = 0, mx = 0, my = 0;
      addEventListener('mousemove', function (e) {
        mx = e.clientX; my = e.clientY; if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0;
          var cx = x + SZ() / 2, cy = y + SZ() / 2, dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(2.6, d / 60);
          eyes.style.transform = 'translate(' + (dx / d * k).toFixed(2) + 'px,' + (dy / d * k).toFixed(2) + 'px)';
        });
      }, { passive: true });
    }
    addEventListener('resize', function () { place(x, y); });
    // arrive: fly in from the left edge
    place(innerWidth - SZ() - 18, innerHeight * .62); el.classList.add('on');
    setTimeout(function () { speak(t('g'), 0, [[t('bt'), tour], [t('bg'), game]], true); setTimeout(function () { if (!touring && !gaming) hush(); }, 6500); }, 1800);
    timer = setTimeout(act, 9000);
  }

  function go() {
    if (window._agcBusy) { addEventListener('agc-done', function () { setTimeout(start, 1500); }, { once: true }); return; }
    setTimeout(start, 4000);
  }
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
