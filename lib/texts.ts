/* 1000 A1 texts, built from 1200 sentences. "# title" starts a topic; each topic has 6 steps (blank line between),
   each with 5 choices "German|Arabic". Every choice of a step fits every choice of the others.
   {m} man's name, {f} woman's name, {c} city, {d} weekday. */
export type Line={de:string;ar:string};
export type Text={id:string;title:string;lines:Line[];topic?:number};
export type Group='alltag'|'leute'|'essen'|'zuhause'|'arbeit'|'unterwegs'|'freizeit'|'natur';
export type Topic={i:number;title:string;ar:string;group:Group;icon:string;ids:string[]};

const RAW=`
# Mein Tag
Ich stehe jeden Morgen um sechs Uhr auf.|أستيقظ كل صباح في الساعة السادسة.
Mein Wecker klingelt um sieben Uhr.|يرنّ منبّهي في الساعة السابعة.
Am Morgen dusche ich zuerst.|في الصباح أستحمّ أولًا.
Ich wache früh auf und öffne das Fenster.|أستيقظ باكرًا وأفتح النافذة.
Am {d} beginnt mein Tag sehr früh.|يوم {d} يبدأ يومي باكرًا جدًا.

Dann trinke ich einen Kaffee mit Milch.|ثم أشرب قهوة بالحليب.
Danach esse ich ein Brot mit Butter.|بعد ذلك آكل خبزًا بالزبدة.
Zum Frühstück esse ich einen Apfel und ein Ei.|في الفطور آكل تفاحة وبيضة.
Ich trinke einen Tee und höre Radio.|أشرب شايًا وأستمع إلى الراديو.
Ich mache schnell das Frühstück für alle.|أحضّر الفطور للجميع بسرعة.

Um acht Uhr fahre ich mit dem Bus zur Arbeit.|في الساعة الثامنة أذهب إلى العمل بالحافلة.
Ich gehe zu Fuß in die Schule.|أذهب إلى المدرسة سيرًا على الأقدام.
Mein Fahrrad steht vor der Tür, und ich fahre los.|دراجتي أمام الباب، فأنطلق.
Der Weg ist kurz, ich brauche nur zehn Minuten.|الطريق قصير، أحتاج إلى عشر دقائق فقط.
Ich nehme meine Tasche und gehe aus dem Haus.|آخذ حقيبتي وأخرج من البيت.

Mittags esse ich mit meinen Kollegen eine Suppe.|في الظهر آكل حساءً مع زملائي.
Am Mittag mache ich eine lange Pause.|في الظهر آخذ استراحة طويلة.
Um zwölf Uhr habe ich immer großen Hunger.|في الساعة الثانية عشرة أكون دائمًا جائعًا جدًا.
In der Pause telefoniere ich mit {f}.|في الاستراحة أتصل بـ{f}.
Mittags kaufe ich ein Brötchen und Wasser.|في الظهر أشتري خبزة صغيرة وماءً.

Am Nachmittag kaufe ich Brot und Gemüse.|بعد الظهر أشتري خبزًا وخضرًا.
Um fünf Uhr bin ich wieder zu Hause.|في الساعة الخامسة أكون في البيت من جديد.
Nach der Arbeit gehe ich im Park spazieren.|بعد العمل أتنزّه في الحديقة.
Am Nachmittag lerne ich eine Stunde Deutsch.|بعد الظهر أدرس الألمانية ساعة.
Später treffe ich {m} in der Stadt.|لاحقًا ألتقي بـ{m} في المدينة.

Am Abend koche ich und sehe einen Film.|في المساء أطبخ وأشاهد فيلمًا.
Um elf Uhr gehe ich ins Bett.|في الساعة الحادية عشرة أذهب إلى السرير.
Abends lese ich ein Buch und schlafe bald.|في المساء أقرأ كتابًا وأنام بعد قليل.
Am Abend bin ich müde, aber glücklich.|في المساء أكون متعبًا لكن سعيدًا.
Dann höre ich Musik und mache das Licht aus.|ثم أستمع إلى الموسيقى وأطفئ الضوء.

# Meine Familie
Meine Familie ist groß und wohnt in {c}.|عائلتي كبيرة وتسكن في {c}.
Ich habe eine kleine Familie.|لديّ عائلة صغيرة.
Hier ist ein Foto von meiner Familie.|هذه صورة لعائلتي.
Ich möchte meine Familie vorstellen.|أودّ أن أقدّم عائلتي.
Meine Familie ist sehr wichtig für mich.|عائلتي مهمة جدًا بالنسبة إليّ.

Mein Vater heißt {m} und arbeitet als Fahrer.|اسم أبي {m} ويعمل سائقًا.
Mein Vater ist fünfzig Jahre alt und sehr ruhig.|أبي عمره خمسون سنة وهو هادئ جدًا.
Mein Vater ist Lehrer und liest viele Bücher.|أبي معلّم ويقرأ كتبًا كثيرة.
Mein Vater kocht gern und oft.|أبي يحب الطبخ ويطبخ كثيرًا.
Mein Vater arbeitet viel, aber am Sonntag hat er Zeit.|أبي يعمل كثيرًا، لكن لديه وقت يوم الأحد.

Meine Mutter ist Ärztin und kommt spät nach Hause.|أمي طبيبة وتعود إلى البيت متأخرة.
Meine Mutter heißt {f} und lacht gern.|اسم أمي {f} وتحب الضحك.
Meine Mutter hat einen schönen Garten.|لدى أمي حديقة جميلة.
Meine Mutter spricht drei Sprachen.|أمي تتكلم ثلاث لغات.
Meine Mutter arbeitet in einem Büro.|أمي تعمل في مكتب.

Ich habe zwei Brüder, sie gehen noch zur Schule.|لديّ أخوان، ما زالا يذهبان إلى المدرسة.
Meine Schwester ist zwölf Jahre alt.|أختي عمرها اثنتا عشرة سنة.
Mein Bruder studiert und wohnt allein.|أخي يدرس في الجامعة ويسكن وحده.
Ich habe einen Bruder und eine Schwester.|لديّ أخ وأخت.
Meine kleine Schwester spielt gern mit Puppen.|أختي الصغيرة تحب اللعب بالدمى.

Meine Großeltern leben in einem Dorf.|جدّي وجدّتي يعيشان في قرية.
Meine Oma macht den besten Kuchen.|جدّتي تصنع أفضل كعك.
Mein Opa erzählt immer lustige Geschichten.|جدّي يحكي دائمًا قصصًا مضحكة.
Mein Onkel hat drei Kinder und ein großes Haus.|عمّي لديه ثلاثة أطفال وبيت كبير.
Meine Tante besucht uns jeden Monat.|عمّتي تزورنا كل شهر.

Am Sonntag essen wir alle zusammen.|يوم الأحد نأكل كلنا معًا.
Wir telefonieren fast jeden Tag.|نتصل ببعضنا كل يوم تقريبًا.
Im Sommer fahren wir zusammen ans Meer.|في الصيف نسافر معًا إلى البحر.
Ich liebe meine Familie sehr.|أحب عائلتي كثيرًا.
Am Abend sitzen wir zusammen und reden viel.|في المساء نجلس معًا ونتحدث كثيرًا.

# Im Café
Heute gehe ich mit {f} ins Café.|اليوم أذهب مع {f} إلى المقهى.
Das Café ist klein und sehr gemütlich.|المقهى صغير ومريح جدًا.
Am {d} treffe ich {m} im Café.|يوم {d} ألتقي بـ{m} في المقهى.
Neben meiner Wohnung gibt es ein neues Café.|بجانب شقتي يوجد مقهى جديد.
Es regnet, und ich gehe in ein Café.|المطر ينزل، فأدخل إلى مقهى.

Wir sitzen am Fenster und sehen die Straße.|نجلس عند النافذة ونرى الشارع.
Alle Tische sind voll, aber wir finden einen Platz.|كل الطاولات ممتلئة، لكننا نجد مكانًا.
Die Stühle sind alt, aber bequem.|الكراسي قديمة لكنها مريحة.
Es riecht gut nach Kaffee und Kuchen.|توجد رائحة طيبة من القهوة والكعك.
Die Musik ist leise und schön.|الموسيقى هادئة وجميلة.

Der Kellner kommt und fragt: Was möchten Sie trinken?|يأتي النادل ويسأل: ماذا تريدون أن تشربوا؟
Die Kellnerin ist nett und bringt die Karte.|النادلة لطيفة وتحضر القائمة.
Ich lese die Karte und habe viele Ideen.|أقرأ القائمة ولديّ أفكار كثيرة.
Ich rufe den Kellner und bestelle.|أنادي النادل وأطلب.
Eine junge Frau arbeitet hier und hilft uns.|امرأة شابة تعمل هنا وتساعدنا.

Ich nehme einen Kaffee mit Zucker.|آخذ قهوة بالسكر.
Ich möchte einen Tee mit Zitrone, bitte.|أريد شايًا بالليمون من فضلك.
Ich trinke eine heiße Schokolade.|أشرب شوكولاتة ساخنة.
Ich bestelle einen Orangensaft und ein Glas Wasser.|أطلب عصير برتقال وكأس ماء.
Heute trinke ich keinen Kaffee, ich trinke Milch.|اليوم لا أشرب قهوة، بل أشرب حليبًا.

Dazu esse ich ein Stück Apfelkuchen.|وآكل معها قطعة من كعكة التفاح.
Der Schokoladenkuchen schmeckt sehr gut.|كعكة الشوكولاتة لذيذة جدًا.
Ich habe Hunger und bestelle ein Brötchen mit Käse.|أنا جائع وأطلب خبزة صغيرة بالجبن.
Wir teilen einen großen Kuchen.|نتقاسم كعكة كبيرة.
Das Eis hier ist frisch und nicht zu süß.|المثلجات هنا طازجة وليست حلوة جدًا.

Am Ende bezahle ich acht Euro.|في النهاية أدفع ثمانية يورو.
Wir bleiben zwei Stunden und reden viel.|نبقى ساعتين ونتحدث كثيرًا.
Die Rechnung ist nicht teuer.|الحساب ليس غاليًا.
Morgen komme ich gern wieder.|غدًا سأعود بكل سرور.
Dann sagen wir danke und gehen nach Hause.|ثم نقول شكرًا ونذهب إلى البيت.

# Im Supermarkt
Mein Kühlschrank ist leer, ich muss einkaufen.|ثلاجتي فارغة، يجب أن أتسوّق.
Am {d} gehe ich immer in den Supermarkt.|يوم {d} أذهب دائمًا إلى السوبرماركت.
Der Supermarkt ist nur fünf Minuten von hier.|السوبرماركت يبعد خمس دقائق فقط من هنا.
Heute kaufe ich mit {m} ein.|اليوم أتسوّق مع {m}.
Ich schreibe eine Liste und nehme eine Tasche mit.|أكتب قائمة وآخذ معي حقيبة.

Zuerst suche ich Milch und Käse.|أولًا أبحث عن الحليب والجبن.
Ich brauche zehn Eier und ein Brot.|أحتاج إلى عشر بيضات وخبزة.
Ich nehme Reis und zwei Dosen Tomaten.|آخذ أرزًا وعلبتين من الطماطم.
Links gibt es Brot, rechts gibt es Fleisch.|على اليسار يوجد الخبز، وعلى اليمين اللحم.
Die Butter ist heute sehr billig.|الزبدة رخيصة جدًا اليوم.

Die Äpfel sind rot und frisch.|التفاح أحمر وطازج.
Ich kaufe ein Kilo Kartoffeln und drei Zwiebeln.|أشتري كيلو من البطاطس وثلاث بصلات.
Die Bananen sind noch grün, ich nehme Birnen.|الموز ما زال أخضر، فآخذ الإجاص.
Das Gemüse kommt aus der Region.|الخضر تأتي من المنطقة.
Der Salat sieht gut aus und kostet einen Euro.|السلطة تبدو جيدة وثمنها يورو واحد.

Wo ist der Zucker? Ich finde ihn nicht.|أين السكر؟ لا أجده.
Ein Verkäufer hilft mir und zeigt mir das Regal.|بائع يساعدني ويريني الرف.
Ich frage eine Frau: Wo finde ich das Salz?|أسأل امرأة: أين أجد الملح؟
Es gibt heute viele Leute im Supermarkt.|اليوم يوجد ناس كثيرون في السوبرماركت.
Ein Kind möchte Schokolade, aber die Mutter sagt nein.|طفل يريد شوكولاتة، لكن أمه تقول لا.

An der Kasse warte ich zehn Minuten.|أنتظر عشر دقائق عند الصندوق.
Die Kassiererin ist freundlich und sagt guten Tag.|أمينة الصندوق لطيفة وتقول نهارك سعيد.
Alles zusammen kostet zwanzig Euro.|الكل معًا بعشرين يورو.
Ich bezahle mit Karte.|أدفع بالبطاقة.
Ich habe kein Geld dabei, aber ich habe meine Karte.|ليس معي نقود، لكن معي بطاقتي.

Die Tasche ist schwer, und ich gehe langsam.|الحقيبة ثقيلة، فأمشي ببطء.
Zu Hause stelle ich alles in den Schrank.|في البيت أضع كل شيء في الخزانة.
Jetzt kann ich ein gutes Essen kochen.|الآن أستطيع أن أطبخ طعامًا جيدًا.
Oh nein, ich habe kein Wasser!|يا للأسف، ليس لديّ ماء!
Dann fahre ich mit dem Fahrrad nach Hause.|ثم أعود إلى البيت بالدراجة.

# Meine Wohnung
Ich wohne in einer Wohnung in {c}.|أسكن في شقة في {c}.
Meine neue Wohnung ist im zweiten Stock.|شقتي الجديدة في الطابق الثاني.
Meine Wohnung liegt in einer ruhigen Straße.|شقتي تقع في شارع هادئ.
Ich habe endlich eine eigene Wohnung.|أخيرًا لديّ شقة خاصة بي.
Das Haus ist alt, aber meine Wohnung ist modern.|المبنى قديم، لكن شقتي حديثة.

Sie hat drei Zimmer, eine Küche und ein Bad.|فيها ثلاث غرف ومطبخ وحمّام.
Sie ist klein, aber sehr hell.|هي صغيرة لكنها مضيئة جدًا.
Es gibt zwei Zimmer und einen langen Flur.|توجد غرفتان وممر طويل.
Sie ist groß und hat viele Fenster.|هي كبيرة وفيها نوافذ كثيرة.
Die Zimmer sind warm und sauber.|الغرف دافئة ونظيفة.

Im Wohnzimmer steht ein blaues Sofa.|في غرفة الجلوس أريكة زرقاء.
Das Wohnzimmer ist mein Lieblingszimmer.|غرفة الجلوس هي غرفتي المفضلة.
Im Wohnzimmer gibt es einen Fernseher und ein Regal.|في غرفة الجلوس يوجد تلفاز ورف.
Auf dem Tisch im Wohnzimmer liegen viele Bücher.|على الطاولة في غرفة الجلوس كتب كثيرة.
Im Wohnzimmer hängen drei Bilder an der Wand.|في غرفة الجلوس ثلاث صور معلّقة على الحائط.

In der Küche koche ich jeden Abend.|في المطبخ أطبخ كل مساء.
Die Küche hat einen neuen Herd.|في المطبخ موقد جديد.
Die Küche ist gelb, das finde ich schön.|المطبخ أصفر، وهذا يعجبني.
In der Küche stehen ein Tisch und vier Stühle.|في المطبخ طاولة وأربعة كراسٍ.
Der Kühlschrank ist alt und sehr laut.|الثلاجة قديمة وصوتها عالٍ جدًا.

Auf dem Balkon habe ich viele Blumen.|على الشرفة لديّ أزهار كثيرة.
Leider habe ich keinen Balkon.|للأسف ليس لديّ شرفة.
Vom Fenster sehe ich einen großen Baum.|من النافذة أرى شجرة كبيرة.
Das Bad ist klein und hat kein Fenster.|الحمّام صغير وليس فيه نافذة.
Im Schlafzimmer stehen ein Bett und ein Schrank.|في غرفة النوم سرير وخزانة.

Die Miete kostet sechshundert Euro im Monat.|الإيجار ستمئة يورو في الشهر.
Meine Nachbarn sind sehr nett.|جيراني لطفاء جدًا.
Ich fühle mich hier wohl.|أشعر بالراحة هنا.
Die Wohnung ist nicht teuer, und ich bin zufrieden.|الشقة ليست غالية، وأنا راضٍ.
Am {d} kommen Freunde zu Besuch.|يوم {d} يأتي أصدقاء لزيارتي.

# Mein Zimmer
Mein Zimmer ist klein, aber schön.|غرفتي صغيرة لكنها جميلة.
Ich habe ein großes Zimmer im Haus von {f}.|لديّ غرفة كبيرة في بيت {f}.
Das hier ist mein Zimmer.|هذه هي غرفتي.
Mein Zimmer hat ein Fenster und eine weiße Tür.|في غرفتي نافذة وباب أبيض.
Ich bin sehr gern in meinem Zimmer.|أحب كثيرًا أن أكون في غرفتي.

Das Bett steht links an der Wand.|السرير على اليسار بجانب الحائط.
Mein Bett ist breit und sehr bequem.|سريري عريض ومريح جدًا.
Neben dem Bett steht eine kleine Lampe.|بجانب السرير مصباح صغير.
Unter dem Bett liegen meine Schuhe.|تحت السرير حذائي.
Auf dem Bett liegen drei Kissen.|على السرير ثلاث وسائد.

Der Schreibtisch steht vor dem Fenster.|المكتب أمام النافذة.
Auf dem Schreibtisch steht mein Computer.|على المكتب حاسوبي.
Mein Schreibtisch ist leider nie ordentlich.|مكتبي للأسف غير مرتّب أبدًا.
Auf dem Tisch liegen Stifte, Papier und ein Heft.|على الطاولة أقلام وورق ودفتر.
Ich habe einen alten Tisch aus Holz.|لديّ طاولة قديمة من الخشب.

Im Schrank sind meine Hosen und Hemden.|في الخزانة سراويلي وقمصاني.
Der Schrank ist braun und sehr groß.|الخزانة بنّية وكبيرة جدًا.
Mein Schrank ist voll, ich brauche mehr Platz.|خزانتي ممتلئة، أحتاج إلى مكان أكثر.
Im Regal stehen viele Bücher.|على الرف كتب كثيرة.
Neben der Tür steht ein grüner Stuhl.|بجانب الباب كرسي أخضر.

An der Wand hängt ein Bild von {c}.|على الحائط صورة لمدينة {c}.
Die Wände sind blau, das ist meine Lieblingsfarbe.|الجدران زرقاء، وهذا لوني المفضل.
Der Teppich ist rot und weich.|السجادة حمراء وناعمة.
Die Uhr an der Wand geht falsch.|الساعة على الحائط غير مضبوطة.
Am Fenster steht eine kleine Pflanze.|عند النافذة نبتة صغيرة.

Hier lerne ich, lese ich und schlafe ich.|هنا أدرس وأقرأ وأنام.
Am {d} räume ich mein Zimmer auf.|يوم {d} أرتّب غرفتي.
Abends höre ich hier leise Musik.|في المساء أستمع هنا إلى موسيقى هادئة.
Am Morgen scheint die Sonne in mein Zimmer.|في الصباح تدخل الشمس إلى غرفتي.
Ich möchte bald eine neue Lampe kaufen.|أريد أن أشتري قريبًا مصباحًا جديدًا.

# Im Deutschkurs
Ich lerne seit drei Monaten Deutsch.|أتعلّم الألمانية منذ ثلاثة أشهر.
Am {d} habe ich Deutschkurs.|يوم {d} لديّ درس ألمانية.
Mein Deutschkurs beginnt um neun Uhr.|يبدأ درس الألمانية في الساعة التاسعة.
Ich besuche einen Deutschkurs in {c}.|أحضر دورة ألمانية في {c}.
Heute ist mein erster Tag im Deutschkurs.|اليوم أول يوم لي في دورة الألمانية.

Unsere Lehrerin heißt {f} und ist sehr geduldig.|اسم معلّمتنا {f} وهي صبورة جدًا.
Unser Lehrer heißt {m} und spricht langsam.|اسم معلّمنا {m} ويتكلم ببطء.
Der Lehrer schreibt neue Wörter an die Tafel.|المعلّم يكتب كلمات جديدة على السبورة.
Die Lehrerin stellt viele Fragen.|المعلّمة تطرح أسئلة كثيرة.
Der Lehrer erklärt alles sehr gut.|المعلّم يشرح كل شيء جيدًا جدًا.

Wir sind zwölf Schüler aus vielen Ländern.|نحن اثنا عشر طالبًا من بلدان كثيرة.
Neben mir sitzt eine Frau aus Spanien.|تجلس بجانبي امرأة من إسبانيا.
Die Gruppe ist klein, und alle sind freundlich.|المجموعة صغيرة والجميع لطفاء.
Mein Freund aus Italien sitzt vor mir.|صديقي من إيطاليا يجلس أمامي.
Im Kurs sprechen wir nur Deutsch.|في الدرس نتكلم الألمانية فقط.

Zuerst lesen wir einen kurzen Text.|أولًا نقرأ نصًا قصيرًا.
Wir hören ein Gespräch und schreiben die Antworten.|نستمع إلى حوار ونكتب الإجابات.
Heute lernen wir die Zahlen und die Farben.|اليوم نتعلّم الأرقام والألوان.
Dann üben wir die Verben zusammen.|ثم نتدرّب على الأفعال معًا.
Wir spielen ein Spiel mit Karten und lachen viel.|نلعب لعبة بالبطاقات ونضحك كثيرًا.

Die Aussprache ist für mich schwer.|النطق صعب عليّ.
Ich verstehe nicht alles, aber ich frage viel.|لا أفهم كل شيء، لكنني أسأل كثيرًا.
Die Grammatik ist nicht einfach.|القواعد ليست سهلة.
Manche Wörter sind sehr lang.|بعض الكلمات طويلة جدًا.
Ich mache noch Fehler, aber das ist normal.|ما زلت أرتكب أخطاء، لكن هذا طبيعي.

Zu Hause mache ich die Hausaufgaben.|في البيت أقوم بالواجبات.
Ich lese jeden Tag laut auf Deutsch.|أقرأ كل يوم بالألمانية بصوت عالٍ.
Nächste Woche schreiben wir einen Test.|الأسبوع القادم لدينا امتحان.
Bald kann ich gut Deutsch sprechen.|قريبًا سأتكلم الألمانية جيدًا.
Nach dem Kurs trinken wir zusammen einen Kaffee.|بعد الدرس نشرب قهوة معًا.

# Das Wetter
Heute ist das Wetter in {c} schön.|الطقس اليوم جميل في {c}.
Am Morgen sehe ich aus dem Fenster.|في الصباح أنظر من النافذة.
Das Wetter ist heute wirklich komisch.|الطقس اليوم غريب حقًا.
Im Radio höre ich das Wetter für heute.|في الراديو أسمع حالة الطقس لهذا اليوم.
Es ist {d}, und ich habe frei.|اليوم هو {d}، وأنا في عطلة.

Der Himmel ist blau, und die Sonne scheint.|السماء زرقاء والشمس مشرقة.
Es ist windig, und die Bäume bewegen sich.|الريح تهبّ والأشجار تتحرك.
Am Himmel sind ein paar weiße Wolken.|في السماء بعض الغيوم البيضاء.
Die Luft ist frisch und klar.|الهواء منعش وصافٍ.
Es ist noch ein bisschen neblig.|ما زال هناك قليل من الضباب.

Es sind achtzehn Grad, das ist angenehm.|الحرارة ثماني عشرة درجة، وهذا لطيف.
Es ist nicht kalt und nicht heiß.|الجو ليس باردًا ولا حارًا.
Im Schatten ist es ein bisschen kühl.|في الظل الجو بارد قليلًا.
Gestern war es viel kälter.|أمس كان الجو أبرد بكثير.
Ich brauche heute keine dicke Jacke.|اليوم لا أحتاج إلى سترة سميكة.

Am Mittag kommen plötzlich dunkle Wolken.|في الظهر تأتي فجأة غيوم داكنة.
Um drei Uhr beginnt es zu regnen.|في الساعة الثالثة يبدأ المطر.
Später regnet es, und die Straße ist nass.|لاحقًا ينزل المطر والشارع مبلّل.
Am Nachmittag höre ich ein Gewitter.|بعد الظهر أسمع عاصفة رعدية.
Dann fallen die ersten Regentropfen.|ثم تسقط أولى قطرات المطر.

Ich nehme meinen Regenschirm mit.|آخذ مظلتي معي.
Ich habe keinen Schirm und werde nass.|ليس لديّ مظلة فأتبلّل.
Die Kinder laufen schnell nach Hause.|الأطفال يركضون بسرعة إلى البيت.
{m} wartet im Café auf besseres Wetter.|{m} ينتظر في المقهى طقسًا أفضل.
Ich ziehe meine alten Stiefel an.|ألبس حذائي القديم الطويل.

Am Abend sehe ich einen Regenbogen.|في المساء أرى قوس قزح.
Morgen soll wieder die Sonne scheinen.|غدًا يُتوقّع أن تشرق الشمس من جديد.
Ich trinke Tee und höre den Regen.|أشرب الشاي وأستمع إلى المطر.
Am Abend ist der Himmel rot und schön.|في المساء تكون السماء حمراء وجميلة.
Ich mag jedes Wetter, auch den Regen.|أحب كل أنواع الطقس، حتى المطر.

# Das Wochenende
Endlich ist Wochenende!|أخيرًا عطلة نهاية الأسبوع!
Am Wochenende muss ich nicht arbeiten.|في عطلة نهاية الأسبوع لا يجب أن أعمل.
Dieses Wochenende besuche ich {f} in {c}.|في عطلة هذا الأسبوع أزور {f} في {c}.
Ich freue mich immer auf das Wochenende.|أفرح دائمًا بقدوم عطلة نهاية الأسبوع.
Mein Wochenende beginnt am Freitag um vier Uhr.|تبدأ عطلتي يوم الجمعة في الساعة الرابعة.

Am Samstag schlafe ich lange.|يوم السبت أنام طويلًا.
Am Samstag stehe ich erst um zehn Uhr auf.|يوم السبت لا أستيقظ إلا في الساعة العاشرة.
Am Samstagmorgen gehe ich auf den Markt.|صباح السبت أذهب إلى السوق.
Am Samstag putze ich zuerst die Wohnung.|يوم السبت أنظّف الشقة أولًا.
Am Samstag frühstücke ich mit meinen Eltern.|يوم السبت أتناول الفطور مع والديّ.

Danach fahre ich mit dem Fahrrad zum See.|بعد ذلك أذهب بالدراجة إلى البحيرة.
Am Nachmittag spiele ich Fußball mit {m}.|بعد الظهر ألعب كرة القدم مع {m}.
Dann gehe ich in die Stadt und kaufe ein Buch.|ثم أذهب إلى المدينة وأشتري كتابًا.
Am Nachmittag backe ich einen Kuchen.|بعد الظهر أخبز كعكة.
Später gehe ich in ein Museum.|لاحقًا أذهب إلى متحف.

Am Abend essen wir Pizza und lachen viel.|في المساء نأكل البيتزا ونضحك كثيرًا.
Am Samstagabend gehe ich ins Kino.|مساء السبت أذهب إلى السينما.
Abends spielen wir Karten bis Mitternacht.|في المساء نلعب الورق حتى منتصف الليل.
Am Abend kommen Freunde, und wir kochen zusammen.|في المساء يأتي أصدقاء ونطبخ معًا.
Abends bleibe ich zu Hause und lese.|في المساء أبقى في البيت وأقرأ.

Am Sonntag ist alles ruhig.|يوم الأحد كل شيء هادئ.
Am Sonntag gehe ich im Wald spazieren.|يوم الأحد أتنزّه في الغابة.
Am Sonntag rufe ich meine Großmutter an.|يوم الأحد أتصل بجدّتي.
Am Sonntag sind die Geschäfte geschlossen.|يوم الأحد المحلات مغلقة.
Am Sonntag schwimme ich eine Stunde.|يوم الأحد أسبح ساعة.

Das Wochenende ist leider zu kurz.|عطلة نهاية الأسبوع قصيرة جدًا للأسف.
Am Montag beginnt die Arbeit wieder.|يوم الاثنين يبدأ العمل من جديد.
So ein Wochenende gefällt mir.|عطلة كهذه تعجبني.
Am Sonntagabend gehe ich früh ins Bett.|مساء الأحد أذهب إلى السرير باكرًا.
Jetzt habe ich wieder viel Energie.|الآن لديّ طاقة كبيرة من جديد.

# Mein bester Freund
Mein bester Freund heißt {m}.|أفضل صديق لي اسمه {m}.
Das ist {m}, wir sind gute Freunde.|هذا {m}، نحن صديقان جيدان.
Ich habe einen guten Freund, sein Name ist {m}.|لديّ صديق جيد، اسمه {m}.
Kennst du {m}? Er ist mein bester Freund.|هل تعرف {m}؟ إنه أفضل صديق لي.
{m} und ich kennen uns seit zehn Jahren.|أنا و{m} نعرف بعضنا منذ عشر سنوات.

Er ist zwanzig Jahre alt und kommt aus {c}.|عمره عشرون سنة وهو من {c}.
Er wohnt in {c} mit seiner Familie.|يسكن في {c} مع عائلته.
Er wohnt in meiner Straße, nur drei Häuser weiter.|يسكن في شارعي، بعد ثلاثة بيوت فقط.
Er ist ein Jahr älter als ich.|هو أكبر مني بسنة.
Er lebt allein in einer kleinen Wohnung.|يعيش وحده في شقة صغيرة.

Er ist groß und hat kurze Haare.|هو طويل وشعره قصير.
Er hat braune Augen und trägt eine Brille.|عيناه بنّيتان ويضع نظارة.
Er trägt immer eine schwarze Jacke.|يلبس دائمًا سترة سوداء.
Er hat lange Haare und einen Bart.|شعره طويل ولديه لحية.
Er ist klein, aber sehr stark.|هو قصير لكنه قوي جدًا.

Er arbeitet als Koch in einem Restaurant.|يعمل طبّاخًا في مطعم.
Er studiert Medizin und lernt sehr viel.|يدرس الطب ويدرس كثيرًا جدًا.
Er repariert Autos, das macht ihm Spaß.|يصلّح السيارات، وهذا يمتعه.
Er arbeitet in einem Geschäft für Computer.|يعمل في محل للحواسيب.
Er ist Verkäufer und arbeitet auch am Samstag.|هو بائع ويعمل يوم السبت أيضًا.

Er spielt gern Gitarre und singt laut.|يحب العزف على الغيتار ويغني بصوت عالٍ.
Er liebt Fußball und kennt alle Spieler.|يعشق كرة القدم ويعرف كل اللاعبين.
In seiner Freizeit fotografiert er Tiere.|في وقت فراغه يصوّر الحيوانات.
Er reist gern und spricht vier Sprachen.|يحب السفر ويتكلم أربع لغات.
Er kocht sehr gut, am liebsten Nudeln.|يطبخ جيدًا جدًا، ويفضّل المعكرونة.

Er ist immer lustig, und ich lache viel mit ihm.|هو مرح دائمًا، وأضحك معه كثيرًا.
Er hilft mir immer.|هو يساعدني دائمًا.
Am {d} gehen wir oft zusammen schwimmen.|يوم {d} نذهب كثيرًا للسباحة معًا.
Wir schreiben uns jeden Tag Nachrichten.|نكتب لبعضنا رسائل كل يوم.
Ohne ihn ist der Tag langweilig.|من دونه يكون اليوم مملًا.

# Meine beste Freundin
Meine beste Freundin heißt {f}.|أفضل صديقة لي اسمها {f}.
{f} ist meine Freundin aus der Schule.|{f} صديقتي من أيام المدرسة.
Ich möchte über meine Freundin {f} sprechen.|أريد أن أتحدث عن صديقتي {f}.
Das ist {f}, sie ist wie eine Schwester für mich.|هذه {f}، هي مثل أخت لي.
Ich kenne {f} aus dem Sprachkurs.|أعرف {f} من دورة اللغة.

Sie ist neunzehn Jahre alt und wohnt in {c}.|عمرها تسع عشرة سنة وتسكن في {c}.
Sie kommt aus der Türkei und lebt jetzt in {c}.|هي من تركيا وتعيش الآن في {c}.
Sie hat im Mai Geburtstag.|عيد ميلادها في شهر ماي.
Sie wohnt mit zwei Freundinnen zusammen.|تسكن مع صديقتين.
Sie hat zwei Kinder und einen Hund.|لديها طفلان وكلب.

Ihre Haare sind lang und schwarz.|شعرها طويل وأسود.
Sie hat grüne Augen und ein schönes Lächeln.|عيناها خضراوان وابتسامتها جميلة.
Sie trägt gern bunte Kleider.|تحب لبس الفساتين الملوّنة.
Sie ist sportlich und läuft sehr schnell.|هي رياضية وتركض بسرعة كبيرة.
Sie trägt eine runde Brille.|تضع نظارة مستديرة.

Sie arbeitet als Krankenschwester im Krankenhaus.|تعمل ممرضة في المستشفى.
Sie ist Lehrerin für Musik.|هي معلّمة موسيقى.
Sie arbeitet in einer Bäckerei und steht früh auf.|تعمل في مخبزة وتستيقظ باكرًا.
Sie studiert an der Universität und lernt jeden Tag.|تدرس في الجامعة وتراجع كل يوم.
Sie schreibt kleine Artikel für eine Zeitung.|تكتب مقالات صغيرة لجريدة.

Sie malt gern Bilder von Blumen.|تحب رسم صور الأزهار.
Am Abend tanzt sie in einer Gruppe.|في المساء ترقص في مجموعة.
Sie liest jede Woche ein neues Buch.|تقرأ كل أسبوع كتابًا جديدًا.
Sie liebt Tiere, besonders Pferde.|تحب الحيوانات، خاصة الخيول.
Sie backt den besten Kuchen der Welt.|تخبز أفضل كعكة في العالم.

Wir trinken oft Tee und reden über alles.|نشرب الشاي كثيرًا ونتحدث عن كل شيء.
Sie hört gut zu und gibt mir gute Tipps.|تستمع جيدًا وتعطيني نصائح مفيدة.
Am {d} gehen wir zusammen einkaufen.|يوم {d} نذهب للتسوّق معًا.
Nächstes Jahr wollen wir zusammen reisen.|السنة القادمة نريد أن نسافر معًا.
Ich bin froh, dass ich sie kenne.|أنا سعيد لأنني أعرفها.

# Beim Arzt
Ich bin heute krank.|أنا مريض اليوم.
Heute geht es mir nicht gut.|لست بخير اليوم.
Seit {d} fühle ich mich schlecht.|منذ {d} أشعر بأنني لست بخير.
Ich habe in der Nacht schlecht geschlafen.|نمت نومًا سيئًا هذه الليلة.
Heute gehe ich nicht zur Arbeit, ich bin krank.|اليوم لا أذهب إلى العمل، أنا مريض.

Ich habe Kopfschmerzen und Fieber.|لديّ صداع وحمّى.
Mein Hals tut weh, und ich huste viel.|حلقي يؤلمني وأسعل كثيرًا.
Mein Bauch tut weh, und ich kann nicht essen.|بطني يؤلمني ولا أستطيع أن آكل.
Mein Rücken tut weh, und ich bin sehr müde.|ظهري يؤلمني وأنا متعب جدًا.
Mir ist kalt, und meine Nase läuft.|أشعر بالبرد وأنفي يسيل.

Ich rufe den Arzt an und bekomme einen Termin.|أتصل بالطبيب وأحصل على موعد.
{m} fährt mich mit dem Auto zum Arzt.|{m} يأخذني بالسيارة إلى الطبيب.
Um zehn Uhr habe ich einen Termin beim Arzt.|في الساعة العاشرة لديّ موعد عند الطبيب.
Die Praxis ist im ersten Stock.|العيادة في الطابق الأول.
Ich gehe langsam zu Fuß in die Praxis.|أمشي ببطء إلى العيادة.

Im Wartezimmer sitzen viele Leute.|في غرفة الانتظار يجلس ناس كثيرون.
Ich warte zwanzig Minuten und lese eine Zeitung.|أنتظر عشرين دقيقة وأقرأ جريدة.
Eine Frau fragt nach meinem Namen und meiner Karte.|امرأة تسأل عن اسمي وبطاقتي.
Im Wartezimmer weint ein kleines Kind.|في غرفة الانتظار يبكي طفل صغير.
Dann höre ich meinen Namen und stehe auf.|ثم أسمع اسمي فأقف.

Die Ärztin fragt: Was tut Ihnen weh?|الطبيبة تسأل: ماذا يؤلمك؟
Der Arzt sieht in meinen Mund und hört mein Herz.|الطبيب ينظر في فمي ويسمع قلبي.
Der Arzt sagt: Das ist nicht schlimm.|الطبيب يقول: هذا ليس خطيرًا.
Die Ärztin ist nett und nimmt sich Zeit.|الطبيبة لطيفة وتأخذ وقتها.
Der Arzt stellt mir viele Fragen.|الطبيب يطرح عليّ أسئلة كثيرة.

Ich soll viel trinken und lange schlafen.|عليّ أن أشرب كثيرًا وأنام طويلًا.
In der Apotheke hole ich ein Medikament.|من الصيدلية آخذ دواءً.
Ich muss drei Tage im Bett bleiben.|يجب أن أبقى في السرير ثلاثة أيام.
Zu Hause trinke ich heißen Tee mit Honig.|في البيت أشرب شايًا ساخنًا بالعسل.
Nächste Woche bin ich hoffentlich wieder gesund.|أتمنى أن أتعافى الأسبوع القادم.

# Im Restaurant
Heute Abend essen wir im Restaurant.|هذا المساء نأكل في المطعم.
{f} hat Geburtstag und lädt uns ins Restaurant ein.|عيد ميلاد {f} اليوم، وهي تدعونا إلى المطعم.
Am {d} gehe ich mit {m} essen.|يوم {d} أذهب مع {m} للأكل في الخارج.
In {c} gibt es ein gutes Restaurant.|في {c} يوجد مطعم جيد.
Wir haben Hunger und suchen ein Restaurant.|نحن جائعون ونبحث عن مطعم.

Wir haben einen Tisch für vier Personen.|لدينا طاولة لأربعة أشخاص.
Der Kellner zeigt uns einen Tisch am Fenster.|النادل يرينا طاولة عند النافذة.
Das Restaurant ist voll und ziemlich laut.|المطعم ممتلئ وفيه ضجيج.
Auf dem Tisch stehen Kerzen und Blumen.|على الطاولة شموع وأزهار.
Wir sitzen draußen, denn es ist warm.|نجلس في الخارج لأن الجو دافئ.

Die Karte ist lang, und ich lese alles.|القائمة طويلة وأقرأ كل شيء.
Der Kellner fragt: Haben Sie schon gewählt?|النادل يسأل: هل اخترتم؟
Zuerst bestellen wir Wasser und Apfelsaft.|أولًا نطلب ماءً وعصير تفاح.
Ich verstehe ein Wort auf der Karte nicht.|لا أفهم كلمة في القائمة.
Als Vorspeise nehmen wir einen Salat.|كمقبّلات نأخذ سلطة.

Ich nehme Fisch mit Kartoffeln.|آخذ سمكًا مع البطاطس.
Ich bestelle eine große Pizza mit Käse.|أطلب بيتزا كبيرة بالجبن.
Ich möchte Hähnchen mit Reis, bitte.|أريد دجاجًا مع الأرز من فضلك.
Ich esse kein Fleisch und nehme Nudeln mit Gemüse.|لا آكل اللحم، وآخذ معكرونة بالخضر.
Ich esse eine Tomatensuppe mit frischem Brot.|آكل حساء الطماطم مع خبز طازج.

Das Essen kommt schnell und schmeckt sehr gut.|الطعام يأتي بسرعة وهو لذيذ جدًا.
Das Essen ist heiß, ich muss kurz warten.|الطعام ساخن، يجب أن أنتظر قليلًا.
Leider ist mein Essen ein bisschen salzig.|للأسف طعامي مالح قليلًا.
Die Portion ist groß, und ich bin schnell satt.|الكمية كبيرة، وأشبع بسرعة.
Alle sind zufrieden, und keiner redet.|الجميع راضون ولا أحد يتكلم.

Zum Schluss essen wir noch ein Eis.|في الختام نأكل المثلجات أيضًا.
Wir möchten bitte zahlen, sage ich.|أقول: نريد أن ندفع من فضلك.
Zusammen bezahlen wir fünfzig Euro.|ندفع معًا خمسين يورو.
Der Kellner bekommt ein gutes Trinkgeld.|النادل يحصل على بقشيش جيد.
Es war ein schöner Abend.|كانت أمسية جميلة.

# Das Frühstück
Das Frühstück ist für mich sehr wichtig.|الفطور مهم جدًا بالنسبة إليّ.
Ich frühstücke jeden Tag um sieben Uhr.|أتناول الفطور كل يوم في الساعة السابعة.
Am {d} haben wir Zeit für ein großes Frühstück.|يوم {d} لدينا وقت لفطور كبير.
Heute macht {m} das Frühstück.|اليوم {m} يحضّر الفطور.
Guten Morgen, das Frühstück ist fertig!|صباح الخير، الفطور جاهز!

Auf dem Tisch stehen Teller und Tassen.|على الطاولة صحون وفناجين.
Ich decke den Tisch und koche Wasser.|أجهّز الطاولة وأغلي الماء.
Die Küche ist warm und riecht nach Kaffee.|المطبخ دافئ وفيه رائحة القهوة.
Die Sonne scheint auf den Küchentisch.|الشمس تضيء طاولة المطبخ.
Im Radio kommt leise Musik.|في الراديو موسيقى هادئة.

Es gibt frische Brötchen vom Bäcker.|يوجد خبز صغير طازج من المخبزة.
Ich esse zwei Brote mit Marmelade.|آكل شريحتي خبز بالمربّى.
Ich mag Brot mit Käse und Tomaten.|أحب الخبز بالجبن والطماطم.
Heute esse ich Joghurt mit Honig.|اليوم آكل الزبادي بالعسل.
Ich esse Müsli mit kalter Milch.|آكل حبوب الفطور بالحليب البارد.

Dazu koche ich ein Ei.|وأسلق معها بيضة.
Ich schneide eine Banane und einen Apfel.|أقطّع موزة وتفاحة.
Die Butter ist leider zu hart.|الزبدة صلبة جدًا للأسف.
{f} möchte nur ein Stück Kuchen.|{f} تريد قطعة كعك فقط.
Die Kinder essen am liebsten Pfannkuchen.|الأطفال يفضّلون أكل الفطائر.

Ich trinke immer schwarzen Tee.|أشرب دائمًا الشاي الأسود.
Mein Kaffee ist stark und heiß.|قهوتي قوية وساخنة.
Ich trinke ein Glas Orangensaft.|أشرب كأسًا من عصير البرتقال.
Ohne Kaffee kann ich nicht wach werden.|من دون قهوة لا أستطيع أن أصحو.
Ich trinke nur Wasser, das ist gesund.|أشرب الماء فقط، فهذا صحي.

Nach dem Frühstück spüle ich das Geschirr.|بعد الفطور أغسل الصحون.
Dann muss ich schnell zur Arbeit gehen.|ثم يجب أن أذهب بسرعة إلى العمل.
Jetzt kann der Tag beginnen.|الآن يمكن أن يبدأ اليوم.
Wir sitzen lange am Tisch und reden.|نجلس طويلًا إلى الطاولة ونتحدث.
Dann putze ich meine Zähne und bin fertig.|ثم أنظّف أسناني وأكون جاهزًا.

# Ich koche
Heute koche ich für {f}.|اليوم أطبخ من أجل {f}.
Am {d} koche ich immer selbst.|يوم {d} أطبخ دائمًا بنفسي.
Kochen ist mein Hobby.|الطبخ هوايتي.
Heute möchte ich etwas Neues kochen.|اليوم أريد أن أطبخ شيئًا جديدًا.
{m} kommt um sieben Uhr zum Essen.|{m} يأتي للأكل في الساعة السابعة.

Ich mache eine Suppe mit viel Gemüse.|أحضّر حساءً بالكثير من الخضر.
Es gibt Nudeln mit Tomatensoße.|الطعام اليوم معكرونة بصلصة الطماطم.
Ich koche Reis mit Hähnchen.|أطبخ الأرز مع الدجاج.
Ich mache Couscous mit Gemüse.|أحضّر الكسكس بالخضر.
Heute gibt es Fisch und Kartoffeln.|اليوم لدينا سمك وبطاطس.

Zuerst wasche ich das Gemüse.|أولًا أغسل الخضر.
Ich schneide zwei Zwiebeln und muss weinen.|أقطّع بصلتين فتدمع عيناي.
Ich brauche ein Messer und einen großen Topf.|أحتاج إلى سكين وقدر كبير.
Zuerst lese ich das Rezept genau.|أولًا أقرأ الوصفة بدقة.
Ich suche das Öl und finde es im Schrank.|أبحث عن الزيت وأجده في الخزانة.

Das Wasser kocht schon.|الماء يغلي الآن.
Alles muss zwanzig Minuten kochen.|يجب أن يُطبخ كل شيء عشرين دقيقة.
Dann kommt ein bisschen Salz und Pfeffer dazu.|ثم أضيف قليلًا من الملح والفلفل.
Ich rühre langsam mit einem Löffel.|أحرّك ببطء بملعقة.
Der Herd ist heiß, ich muss aufpassen.|الموقد ساخن، يجب أن أنتبه.

Es riecht schon sehr gut.|الرائحة طيبة جدًا من الآن.
Ich probiere, und es schmeckt lecker.|أتذوّق، والطعم لذيذ.
Oh, da fehlt noch ein bisschen Salz.|آه، ما زال ينقص قليل من الملح.
In der Küche ist jetzt alles schmutzig.|في المطبخ الآن كل شيء متسخ.
Ich mache noch einen grünen Salat dazu.|وأحضّر أيضًا سلطة خضراء.

Dann decke ich den Tisch, und wir essen.|ثم أجهّز الطاولة ونأكل.
Alle sagen: Das schmeckt wunderbar!|الجميع يقولون: هذا لذيذ جدًا!
Nach dem Essen wasche ich ab.|بعد الأكل أغسل الصحون.
Morgen esse ich den Rest.|غدًا آكل الباقي.
Guten Appetit!|شهية طيبة!

# Meine Arbeit
Ich arbeite als Verkäufer in {c}.|أعمل بائعًا في {c}.
Ich habe seit einem Monat eine neue Arbeit.|لديّ عمل جديد منذ شهر.
Ich arbeite in einer kleinen Firma.|أعمل في شركة صغيرة.
Meine Arbeit macht mir Spaß.|عملي يعجبني.
Ich arbeite in einem großen Hotel.|أعمل في فندق كبير.

Ich beginne um acht Uhr am Morgen.|أبدأ في الساعة الثامنة صباحًا.
Ich arbeite von Montag bis Freitag.|أعمل من الاثنين إلى الجمعة.
Am {d} beginne ich erst um zehn Uhr.|يوم {d} لا أبدأ إلا في الساعة العاشرة.
Ich arbeite acht Stunden am Tag.|أعمل ثماني ساعات في اليوم.
Manchmal arbeite ich auch am Samstag.|أحيانًا أعمل يوم السبت أيضًا.

Ich spreche jeden Tag mit vielen Menschen.|أتكلم كل يوم مع ناس كثيرين.
Ich beantworte Fragen und schreibe viele Listen.|أجيب عن الأسئلة وأكتب قوائم كثيرة.
Ich trage schwere Kisten, das ist anstrengend.|أحمل صناديق ثقيلة، وهذا متعب.
Ich helfe den Kunden und zeige ihnen alles.|أساعد الزبائن وأريهم كل شيء.
Ich telefoniere viel und arbeite am Computer.|أتكلم كثيرًا في الهاتف وأعمل على الحاسوب.

Mein Chef heißt {m} und ist sehr freundlich.|اسم مديري {m} وهو لطيف جدًا.
Meine Chefin ist streng, aber fair.|مديرتي صارمة لكنها عادلة.
Meine Kollegin {f} hilft mir oft.|زميلتي {f} تساعدني كثيرًا.
Ich habe fünf Kollegen, wir sind ein gutes Team.|لديّ خمسة زملاء، ونحن فريق جيد.
Mein Kollege macht immer kleine Witze.|زميلي يمزح دائمًا.

Um zwölf Uhr machen wir Pause.|في الساعة الثانية عشرة نأخذ استراحة.
In der Pause trinke ich Kaffee und esse ein Brot.|في الاستراحة أشرب قهوة وآكل خبزًا.
Mittags gehe ich kurz an die frische Luft.|في الظهر أخرج قليلًا إلى الهواء الطلق.
Wir essen zusammen in der Kantine.|نأكل معًا في مطعم الشركة.
Meine Pause ist leider sehr kurz.|استراحتي قصيرة جدًا للأسف.

Um fünf Uhr habe ich Feierabend.|في الساعة الخامسة ينتهي عملي.
Am Abend bin ich oft müde.|في المساء أكون متعبًا في الغالب.
Ich verdiene gut und bin zufrieden.|أكسب جيدًا وأنا راضٍ.
Nächstes Jahr möchte ich mehr lernen.|السنة القادمة أريد أن أتعلّم أكثر.
Dann fahre ich nach Hause und ruhe mich aus.|ثم أعود إلى البيت وأرتاح.

# Im Büro
Es ist neun Uhr, und ich bin im Büro.|الساعة التاسعة، وأنا في المكتب.
Mein Büro liegt im dritten Stock.|مكتبي في الطابق الثالث.
Heute bin ich als Erster im Büro.|اليوم أنا أول من وصل إلى المكتب.
Ich teile mein Büro mit {f}.|أتقاسم مكتبي مع {f}.
Am {d} ist im Büro immer viel los.|يوم {d} يكون المكتب دائمًا مزدحمًا بالعمل.

Ich mache den Computer an und lese meine E-Mails.|أشغّل الحاسوب وأقرأ بريدي الإلكتروني.
Ich habe heute zwanzig neue Nachrichten.|لديّ اليوم عشرون رسالة جديدة.
Der Computer ist langsam, und ich warte.|الحاسوب بطيء، وأنا أنتظر.
Zuerst hole ich mir einen Kaffee.|أولًا أحضر لنفسي قهوة.
Ich öffne das Fenster und setze mich.|أفتح النافذة وأجلس.

Dann klingelt das Telefon.|ثم يرنّ الهاتف.
Ein Kunde ruft an und hat ein Problem.|زبون يتصل ولديه مشكلة.
Ich schreibe einen Brief an eine Firma.|أكتب رسالة إلى شركة.
Ich suche ein wichtiges Papier.|أبحث عن ورقة مهمة.
Der Drucker funktioniert heute nicht.|الطابعة لا تعمل اليوم.

Um elf Uhr haben wir ein Treffen.|في الساعة الحادية عشرة لدينا اجتماع.
Der Chef möchte mit uns sprechen.|المدير يريد أن يتحدث معنا.
{m} zeigt uns einen neuen Plan.|{m} يرينا خطة جديدة.
Wir sitzen an einem langen Tisch und reden.|نجلس إلى طاولة طويلة ونتحدث.
Alle haben Fragen, und das Treffen dauert lange.|لدى الجميع أسئلة، والاجتماع يطول.

Auf meinem Tisch liegen viele Papiere.|على مكتبي أوراق كثيرة.
Meine Kollegin bringt einen Kuchen mit.|زميلتي تحضر معها كعكة.
Mein Stuhl ist kaputt, ich brauche einen neuen.|كرسيّي مكسور، أحتاج إلى كرسي جديد.
Neben mir steht eine große Pflanze.|بجانبي نبتة كبيرة.
Im Nebenzimmer lacht jemand sehr laut.|في الغرفة المجاورة يضحك أحدهم بصوت عالٍ جدًا.

Am Nachmittag ist es im Büro ruhig.|بعد الظهر يكون المكتب هادئًا.
Um sechs Uhr mache ich das Licht aus.|في الساعة السادسة أطفئ الضوء.
Morgen muss ich noch viel machen.|غدًا ما زال عليّ عمل كثير.
Endlich ist alles fertig, und ich gehe.|أخيرًا كل شيء جاهز، وأذهب.
Ich sage tschüss und nehme den Bus.|أقول وداعًا وأركب الحافلة.

# Im Zug
Heute fahre ich mit dem Zug nach {c}.|اليوم أسافر بالقطار إلى {c}.
Ich sitze im Zug und bin glücklich.|أجلس في القطار وأنا سعيد.
Am {d} fahre ich mit dem Zug zu {m}.|يوم {d} أسافر بالقطار إلى {m}.
Ich kaufe eine Fahrkarte nach {c}.|أشتري تذكرة إلى {c}.
Ich reise gern mit dem Zug.|أحب السفر بالقطار.

Der Zug fährt um neun Uhr ab.|القطار ينطلق في الساعة التاسعة.
Der Zug hat zehn Minuten Verspätung.|القطار متأخر عشر دقائق.
Der Zug steht schon auf Gleis drei.|القطار واقف على الرصيف الثالث.
Der Zug kommt heute pünktlich.|القطار يصل اليوم في موعده.
Am Bahnhof sind sehr viele Menschen.|في المحطة ناس كثيرون جدًا.

Ich habe einen Platz am Fenster.|لديّ مكان عند النافذة.
Ich suche meinen Platz und stelle den Koffer hin.|أبحث عن مكاني وأضع الحقيبة.
Entschuldigung, ist dieser Platz noch frei?|عفوًا، هل هذا المكان شاغر؟
Der Zug ist voll, aber ich finde einen Platz.|القطار ممتلئ، لكنني أجد مكانًا.
Mein Koffer ist schwer, ein Mann hilft mir.|حقيبتي ثقيلة، ورجل يساعدني.

Neben mir sitzt eine alte Dame und schläft.|تجلس بجانبي سيدة مسنّة وتنام.
Vor mir liest ein Student ein dickes Buch.|أمامي طالب يقرأ كتابًا ضخمًا.
Zwei Kinder spielen und lachen laut.|طفلان يلعبان ويضحكان بصوت عالٍ.
Eine Frau telefoniert sehr lange.|امرأة تتكلم في الهاتف طويلًا جدًا.
Ich spreche mit einem netten Mann aus {c}.|أتحدث مع رجل لطيف من {c}.

Ich sehe Wälder, Felder und kleine Dörfer.|أرى غابات وحقولًا وقرى صغيرة.
Draußen stehen Kühe auf der Wiese.|في الخارج أبقار في المرج.
Ich höre Musik und sehe aus dem Fenster.|أستمع إلى الموسيقى وأنظر من النافذة.
Ich esse mein Brot und trinke Wasser.|آكل خبزي وأشرب الماء.
Ein Schaffner kontrolliert die Fahrkarten.|المراقب يتحقق من التذاكر.

Nach zwei Stunden komme ich an.|أصل بعد ساعتين.
Am Bahnhof wartet {f} auf mich.|{f} تنتظرني في المحطة.
Die Fahrt ist schnell vorbei.|الرحلة تنتهي بسرعة.
Beim nächsten Halt muss ich aussteigen.|يجب أن أنزل في المحطة القادمة.
Dann nehme ich meinen Koffer und steige aus.|ثم آخذ حقيبتي وأنزل.

# Mit dem Bus
Ich fahre jeden Tag mit dem Bus.|أركب الحافلة كل يوم.
Es ist halb acht, und ich warte auf den Bus.|الساعة السابعة والنصف، وأنا أنتظر الحافلة.
Mein Fahrrad ist kaputt, ich nehme den Bus.|دراجتي معطّلة، فآخذ الحافلة.
Die Haltestelle ist vor meinem Haus.|الموقف أمام بيتي.
Am {d} fahre ich mit dem Bus in die Stadt.|يوم {d} أذهب بالحافلة إلى المدينة.

Der Bus kommt alle zehn Minuten.|الحافلة تأتي كل عشر دقائق.
Der Bus ist heute leider zu spät.|الحافلة متأخرة اليوم للأسف.
Ich sehe den Bus und laufe schnell.|أرى الحافلة وأركض بسرعة.
Hier wartet auch meine Nachbarin.|جارتي تنتظر هنا أيضًا.
Es ist kalt, und alle warten.|الجو بارد، والجميع ينتظرون.

Ich steige ein und zeige meine Karte.|أصعد وأظهر بطاقتي.
Der Fahrer ist nett und sagt guten Morgen.|السائق لطيف ويقول صباح الخير.
Eine Fahrkarte kostet drei Euro.|ثمن التذكرة ثلاثة يورو.
Ich frage den Fahrer: Fahren Sie zum Bahnhof?|أسأل السائق: هل تذهب إلى المحطة؟
Vorne ist noch ein Platz frei.|في الأمام ما زال هناك مكان شاغر.

Der Bus ist voll, und ich muss stehen.|الحافلة ممتلئة، ويجب أن أقف.
Eine alte Frau steigt ein, und ich stehe auf.|تصعد امرأة مسنّة، فأقف لها.
Viele Schüler fahren zur Schule und sind laut.|تلاميذ كثيرون يذهبون إلى المدرسة ويُحدثون ضجيجًا.
Ein Mann liest die Zeitung.|رجل يقرأ الجريدة.
Ein kleiner Hund sitzt unter dem Sitz.|كلب صغير يجلس تحت المقعد.

Ich lerne im Bus neue deutsche Wörter.|في الحافلة أتعلّم كلمات ألمانية جديدة.
Ich sehe die Geschäfte und die Leute auf der Straße.|أرى المحلات والناس في الشارع.
Der Bus fährt langsam, es gibt viele Autos.|الحافلة تسير ببطء، فالسيارات كثيرة.
Ich schreibe eine Nachricht an {m}.|أكتب رسالة إلى {m}.
An der Ampel müssen wir lange warten.|عند إشارة المرور يجب أن ننتظر طويلًا.

Nach fünf Stationen steige ich aus.|أنزل بعد خمس محطات.
Ich drücke den Knopf, und der Bus hält.|أضغط على الزر فتتوقف الحافلة.
Oh nein, meine Station ist schon vorbei!|يا للأسف، لقد فاتت محطتي!
Die Fahrt dauert nur eine Viertelstunde.|الرحلة تستغرق ربع ساعة فقط.
Von hier gehe ich noch fünf Minuten zu Fuß.|من هنا أمشي خمس دقائق أخرى.

# Meine Stadt
Ich lebe seit zwei Jahren in {c}.|أعيش في {c} منذ سنتين.
{c} ist eine schöne Stadt.|{c} مدينة جميلة.
Meine Stadt heißt {c}.|اسم مدينتي {c}.
Ich wohne in {c} und bin hier glücklich.|أسكن في {c} وأنا سعيد هنا.
Kommen Sie nach {c}, die Stadt ist toll!|تعالوا إلى {c}، المدينة رائعة!

Im Zentrum gibt es viele Geschäfte.|في المركز محلات كثيرة.
Das Zentrum ist alt und sehr schön.|المركز قديم وجميل جدًا.
In der Mitte ist ein großer Platz.|في الوسط ساحة كبيرة.
Im Zentrum fahren keine Autos.|لا تسير السيارات في المركز.
Die Straßen im Zentrum sind immer voll.|الشوارع في المركز مزدحمة دائمًا.

Es gibt ein Theater und drei Museen.|يوجد مسرح وثلاثة متاحف.
Die Kirche ist sehr alt und hoch.|الكنيسة قديمة جدًا وعالية.
Es gibt einen Zoo mit vielen Tieren.|توجد حديقة حيوانات فيها حيوانات كثيرة.
Der Bahnhof ist groß und modern.|المحطة كبيرة وحديثة.
Mein Lieblingsort ist die große Bibliothek.|مكاني المفضل هو المكتبة الكبيرة.

Im Park spielen Kinder und Hunde.|في الحديقة يلعب الأطفال والكلاب.
Die Stadt hat viele Bäume und kleine Parks.|في المدينة أشجار كثيرة وحدائق صغيرة.
Ich gehe oft am Wasser spazieren.|أتنزّه كثيرًا بجانب الماء.
Es gibt gute Wege für Fahrräder.|توجد طرق جيدة للدراجات.
Im Sommer sitzen die Leute lange draußen.|في الصيف يجلس الناس طويلًا في الخارج.

Am {d} ist Markt, dort kaufe ich Obst.|يوم {d} يوجد سوق، وهناك أشتري الفواكه.
Man kann hier sehr gut essen.|يمكن للمرء أن يأكل هنا جيدًا جدًا.
Die Busse fahren auch in der Nacht.|الحافلات تسير في الليل أيضًا.
Die Wohnungen sind leider ziemlich teuer.|الشقق غالية نوعًا ما للأسف.
Die Leute hier sind freundlich und helfen gern.|الناس هنا لطفاء ويحبون المساعدة.

Am Abend sind die Lichter wunderschön.|في المساء تكون الأضواء رائعة.
Ich möchte noch lange hier bleiben.|أريد أن أبقى هنا طويلًا.
Manchmal ist es laut, aber ich mag das.|أحيانًا يوجد ضجيج، لكنني أحب ذلك.
Meine Freunde besuchen mich gern in dieser Stadt.|أصدقائي يحبون زيارتي في هذه المدينة.
Diese Stadt ist jetzt mein Zuhause.|هذه المدينة هي بيتي الآن.

# Im Park
Die Sonne scheint, und ich gehe in den Park.|الشمس مشرقة، وأذهب إلى الحديقة.
Am {d} bin ich mit {f} im Park.|يوم {d} أكون مع {f} في الحديقة.
Der Park ist groß und sehr grün.|الحديقة كبيرة وخضراء جدًا.
Nach der Arbeit gehe ich gern in den Park.|بعد العمل أحب الذهاب إلى الحديقة.
Hinter meinem Haus ist ein kleiner Park.|خلف بيتي حديقة صغيرة.

Ich sitze auf einer Bank unter einem Baum.|أجلس على مقعد تحت شجرة.
Ich lege eine Decke auf das Gras.|أضع غطاءً على العشب.
Ich gehe langsam und atme die frische Luft.|أمشي ببطء وأتنفس الهواء النقي.
Ich habe ein Buch und einen Apfel dabei.|معي كتاب وتفاحة.
Wir suchen einen Platz in der Sonne.|نبحث عن مكان في الشمس.

Viele Kinder spielen mit einem Ball.|أطفال كثيرون يلعبون بكرة.
Ein Junge fährt sehr schnell mit dem Fahrrad.|ولد يركب الدراجة بسرعة كبيرة.
Ein Mädchen isst ein großes Eis.|بنت تأكل مثلجات كبيرة.
Eine Familie macht ein Picknick.|عائلة تقوم بنزهة وتأكل على العشب.
Zwei alte Männer spielen Schach.|رجلان مسنّان يلعبان الشطرنج.

Auf dem See schwimmen fünf Enten.|في البحيرة تسبح خمس بطات.
Ein brauner Hund läuft durch das Wasser.|كلب بنّي يركض في الماء.
In den Bäumen singen die Vögel.|في الأشجار تغنّي العصافير.
Die Blumen sind rot, gelb und weiß.|الأزهار حمراء وصفراء وبيضاء.
Eine kleine Katze schläft unter der Bank.|قطة صغيرة تنام تحت المقعد.

Ein Mann spielt Gitarre, das klingt schön.|رجل يعزف على الغيتار، والصوت جميل.
Viele Leute laufen und machen Sport.|ناس كثيرون يركضون ويمارسون الرياضة.
Eine Frau verkauft kalte Getränke.|امرأة تبيع مشروبات باردة.
Ich mache ein Foto von den Bäumen.|ألتقط صورة للأشجار.
Ich schließe die Augen und höre die Natur.|أغمض عينيّ وأستمع إلى الطبيعة.

Nach einer Stunde gehe ich nach Hause.|بعد ساعة أذهب إلى البيت.
Hier vergesse ich den Stress.|هنا أنسى التوتر.
Am Abend wird es kühl, und wir gehen.|في المساء يبرد الجو، فنذهب.
Morgen komme ich mit {m} wieder.|غدًا أعود مع {m}.
Es ist ein perfekter Nachmittag.|إنه وقت مثالي بعد الظهر.

# Ich mache Sport
Ich mache dreimal pro Woche Sport.|أمارس الرياضة ثلاث مرات في الأسبوع.
Sport ist gut für den Körper.|الرياضة مفيدة للجسم.
Am {d} mache ich immer Sport.|يوم {d} أمارس الرياضة دائمًا.
Ich möchte fit und gesund bleiben.|أريد أن أبقى نشيطًا وبصحة جيدة.
Früher war ich faul, jetzt mache ich Sport.|كنت كسولًا من قبل، والآن أمارس الرياضة.

Ich laufe jeden Morgen fünf Kilometer.|أركض كل صباح خمسة كيلومترات.
Ich schwimme gern, denn Wasser ist mein Element.|أحب السباحة، فالماء عالمي.
Ich spiele Tennis mit meinem Bruder.|ألعب التنس مع أخي.
Ich gehe abends in ein kleines Studio.|في المساء أذهب إلى قاعة رياضة صغيرة.
Ich fahre viel mit dem Fahrrad.|أركب الدراجة كثيرًا.

Meine Sportschuhe sind neu und sehr leicht.|حذائي الرياضي جديد وخفيف جدًا.
Ich nehme immer ein Handtuch und Wasser mit.|آخذ معي دائمًا منشفة وماءً.
Zuerst mache ich ein paar leichte Übungen.|أولًا أقوم ببعض التمارين السهلة.
Ich trage eine kurze Hose und ein altes Hemd.|ألبس سروالًا قصيرًا وقميصًا قديمًا.
In meiner Sporttasche ist alles, was ich brauche.|في حقيبتي الرياضية كل ما أحتاج إليه.

{m} kommt oft mit, zusammen macht es Spaß.|{m} يأتي معي كثيرًا، ومعًا يكون الأمر ممتعًا.
Mein Trainer sagt: Du bist schon viel besser.|مدرّبي يقول: لقد تحسّنت كثيرًا.
Ich höre dabei laute Musik.|أستمع أثناء ذلك إلى موسيقى صاخبة.
{f} ist schneller als ich.|{f} أسرع مني.
Allein ist es langweilig, in der Gruppe ist es schön.|وحدي أشعر بالملل، ومع المجموعة يكون الأمر جميلًا.

Nach einer Stunde bin ich müde und nass.|بعد ساعة أكون متعبًا ومبلّلًا.
Es ist schwer, aber ich mache weiter.|الأمر صعب، لكنني أواصل.
Mein Herz schlägt schnell.|قلبي يدقّ بسرعة.
Danach dusche ich und fühle mich gut.|بعد ذلك أستحمّ وأشعر بأنني بخير.
Meine Beine tun ein bisschen weh.|ساقاي تؤلمانني قليلًا.

Nach dem Sport habe ich großen Hunger.|بعد الرياضة أكون جائعًا جدًا.
In der Nacht schlafe ich sehr gut.|في الليل أنام جيدًا جدًا.
Nächsten Monat laufe ich in einem Rennen.|الشهر القادم سأشارك في سباق للجري.
Nach dem Training trinke ich viel Wasser.|بعد التدريب أشرب ماءً كثيرًا.
Machen Sie auch Sport?|هل تمارس الرياضة أنت أيضًا؟

# Fußball
Fußball ist mein Lieblingssport.|كرة القدم رياضتي المفضلة.
Am {d} gibt es ein wichtiges Spiel.|يوم {d} توجد مباراة مهمة.
Ich spiele seit fünf Jahren Fußball.|ألعب كرة القدم منذ خمس سنوات.
Mein Freund {m} und ich lieben Fußball.|أنا وصديقي {m} نحب كرة القدم.
Heute spielt unsere Mannschaft gegen {c}.|اليوم يلعب فريقنا ضد {c}.

Unsere Mannschaft hat elf Spieler.|في فريقنا أحد عشر لاعبًا.
Wir tragen rote Trikots und weiße Hosen.|نلبس قمصانًا حمراء وسراويل بيضاء.
Der Platz ist nass, aber wir spielen.|الملعب مبلّل، لكننا نلعب.
Das Stadion ist voll, und alle singen.|الملعب ممتلئ والجميع يغنّون.
Vor dem Spiel sind alle ein bisschen nervös.|قبل المباراة يكون الجميع متوترين قليلًا.

Das Spiel beginnt um drei Uhr.|تبدأ المباراة في الساعة الثالثة.
Der Trainer spricht kurz mit der Mannschaft.|المدرّب يتحدث قليلًا مع الفريق.
Mein Bruder steht im Tor.|أخي حارس المرمى.
Ich spiele heute links im Mittelfeld.|ألعب اليوم على اليسار في وسط الميدان.
Die anderen Spieler sind groß und schnell.|اللاعبون الآخرون طوال وسريعون.

Nach zehn Minuten fällt das erste Tor.|بعد عشر دقائق يأتي الهدف الأول.
In der Pause steht es noch null zu null.|في الاستراحة ما زالت النتيجة صفرًا لصفر.
Der Ball geht leider nicht ins Tor.|الكرة للأسف لا تدخل المرمى.
Ein Spieler fällt, aber er steht wieder auf.|لاعب يسقط، لكنه يقف من جديد.
Der Torwart ist heute wirklich gut.|حارس المرمى جيد حقًا اليوم.

Alle rufen laut: Tor, Tor!|الجميع يصرخون: هدف، هدف!
Meine Eltern sehen zu und rufen meinen Namen.|والداي يشاهدان ويناديان باسمي.
Die Leute klatschen und tanzen.|الناس يصفّقون ويرقصون.
Es ist kalt, aber niemand geht nach Hause.|الجو بارد، لكن لا أحد يذهب إلى البيت.
Zwei Minuten vor dem Ende bekommen wir noch eine Chance.|قبل النهاية بدقيقتين نحصل على فرصة أخرى.

Am Ende gewinnen wir zwei zu eins.|في النهاية نفوز اثنين لواحد.
Leider verlieren wir, aber das ist nicht schlimm.|للأسف نخسر، لكن هذا ليس سيئًا.
Nach dem Spiel essen wir zusammen Pizza.|بعد المباراة نأكل البيتزا معًا.
Nächste Woche spielen wir wieder.|الأسبوع القادم نلعب من جديد.
Ich bin müde, aber sehr froh.|أنا متعب لكنني سعيد جدًا.

# Am Meer
Wir machen Urlaub am Meer.|نقضي العطلة عند البحر.
Im Juli fahre ich mit {f} ans Meer.|في جويلية أسافر مع {f} إلى البحر.
Endlich bin ich wieder am Meer.|أخيرًا أنا عند البحر من جديد.
Wir haben zwei Wochen frei und sind am Strand.|لدينا أسبوعان عطلة ونحن على الشاطئ.
Meine Familie liebt das Meer.|عائلتي تحب البحر.

Unser Hotel ist klein und liegt am Strand.|فندقنا صغير ويقع على الشاطئ.
Wir wohnen in einem weißen Haus mit Garten.|نسكن في بيت أبيض له حديقة.
Aus unserem Zimmer sehen wir das Wasser.|من غرفتنا نرى الماء.
Der Strand ist nur hundert Meter weit weg.|الشاطئ يبعد مئة متر فقط.
Wir schlafen in einem Zelt, das ist lustig.|ننام في خيمة، وهذا ممتع.

Das Wasser ist blau und warm.|الماء أزرق ودافئ.
Das Wasser ist kalt, aber ich schwimme trotzdem.|الماء بارد، لكنني أسبح رغم ذلك.
Die Wellen sind heute sehr hoch.|الأمواج عالية جدًا اليوم.
Der Sand ist weiß und heiß.|الرمل أبيض وساخن.
Die Sonne scheint den ganzen Tag.|الشمس مشرقة طوال اليوم.

Am Vormittag schwimmen wir und spielen Ball.|في الصباح نسبح ونلعب بالكرة.
Die Kinder bauen eine große Burg aus Sand.|الأطفال يبنون قلعة كبيرة من الرمل.
Ich liege auf meinem Handtuch und lese.|أستلقي على منشفتي وأقرأ.
Wir suchen schöne Muscheln am Strand.|نبحث عن أصداف جميلة على الشاطئ.
{m} fährt mit einem kleinen Boot.|{m} يركب قاربًا صغيرًا.

Mittags essen wir frischen Fisch.|في الظهر نأكل سمكًا طازجًا.
Ich trinke viel Wasser, denn es ist heiß.|أشرب ماءً كثيرًا لأن الجو حار.
Ein Mann verkauft Eis, und ich nehme zwei Kugeln.|رجل يبيع المثلجات، فآخذ كرتين.
Wir essen Melone im Schatten.|نأكل البطيخ في الظل.
Vergiss deine Sonnencreme nicht, sagt meine Mutter.|أمي تقول: لا تنسَ واقي الشمس.

Am Abend sehen wir die Sonne im Meer.|في المساء نرى الشمس في البحر.
Ich schreibe eine Karte an meine Freunde.|أكتب بطاقة إلى أصدقائي.
Ich möchte nicht nach Hause fahren.|لا أريد أن أعود إلى البيت.
Abends gehen wir lange am Strand spazieren.|في المساء نتنزّه طويلًا على الشاطئ.
Nächstes Jahr kommen wir sicher wieder.|السنة القادمة سنعود بالتأكيد.

# In den Bergen
Wir fahren am {d} in die Berge.|يوم {d} نذهب إلى الجبال.
Ich liebe die Berge und die Ruhe.|أحب الجبال والهدوء.
Heute wandere ich mit {m} in den Bergen.|اليوم أتجوّل مع {m} في الجبال.
Im Herbst machen wir Urlaub in den Bergen.|في الخريف نقضي العطلة في الجبال.
Mein Onkel hat ein kleines Haus in den Bergen.|عمّي لديه بيت صغير في الجبال.

Wir stehen früh auf und packen den Rucksack.|نستيقظ باكرًا ونجهّز حقيبة الظهر.
Ich trage gute Schuhe und eine warme Jacke.|ألبس حذاءً جيدًا وسترة دافئة.
Im Rucksack sind Brot, Käse und Wasser.|في حقيبة الظهر خبز وجبن وماء.
Wir nehmen eine Karte und viel Wasser mit.|نأخذ معنا خريطة وماءً كثيرًا.
Um acht Uhr gehen wir los.|في الساعة الثامنة ننطلق.

Der Weg ist lang und geht nach oben.|الطريق طويل ويصعد إلى الأعلى.
Zuerst gehen wir durch einen dunklen Wald.|أولًا نمرّ عبر غابة مظلمة.
Der Weg ist leicht, auch für Kinder.|الطريق سهل، حتى للأطفال.
Neben dem Weg ist ein kleiner Fluss.|بجانب الطريق نهر صغير.
Wir gehen langsam und machen viele Pausen.|نمشي ببطء ونتوقف كثيرًا للراحة.

Auf der Wiese stehen braune Kühe.|في المرج أبقار بنّية.
Wir sehen blaue Blumen und einen großen Vogel.|نرى أزهارًا زرقاء وطائرًا كبيرًا.
Die Luft ist kalt und sehr sauber.|الهواء بارد ونقي جدًا.
Oben liegt noch ein bisschen Schnee.|في الأعلى ما زال هناك قليل من الثلج.
Ein Hund kommt zu uns und möchte spielen.|يأتي إلينا كلب ويريد أن يلعب.

Nach drei Stunden sind wir oben.|بعد ثلاث ساعات نصل إلى القمة.
Von hier sehen wir das ganze Tal.|من هنا نرى الوادي كله.
Wir sitzen auf einem Stein und essen.|نجلس على حجر ونأكل.
Ich mache viele Fotos von den Bergen.|ألتقط صورًا كثيرة للجبال.
In einer Hütte trinken wir heißen Tee.|في كوخ نشرب شايًا ساخنًا.

Am Abend tun meine Füße weh.|في المساء تؤلمني قدماي.
Der Weg nach unten geht sehr schnell.|النزول سريع جدًا.
Wir sind müde, aber zufrieden.|نحن متعبون لكننا راضون.
In der Nacht sehen wir tausend Sterne.|في الليل نرى ألف نجمة.
Bald möchte ich wieder wandern.|أريد أن أعود قريبًا للمشي في الجبال.

# Unser Hund
Wir haben einen Hund, er heißt Bello.|لدينا كلب اسمه بيلو.
Unser Hund heißt Rex und ist drei Jahre alt.|اسم كلبنا ريكس وعمره ثلاث سنوات.
Mein Hund ist mein bester Freund.|كلبي هو أفضل صديق لي.
Seit einem Jahr haben wir einen Hund.|لدينا كلب منذ سنة.
{f} hat mir einen kleinen Hund geschenkt.|{f} أهدتني كلبًا صغيرًا.

Er ist braun und hat große Ohren.|هو بنّي وأذناه كبيرتان.
Er ist sehr groß, aber lieb.|هو كبير جدًا لكنه لطيف.
Er ist klein, weiß und sehr schnell.|هو صغير وأبيض وسريع جدًا.
Er hat schwarze Augen und eine nasse Nase.|عيناه سوداوان وأنفه مبلّل.
Er hat ein weiches Fell und kurze Beine.|فروه ناعم وأرجله قصيرة.

Am Morgen möchte er sofort nach draußen.|في الصباح يريد أن يخرج فورًا.
Dreimal am Tag gehe ich mit ihm spazieren.|أتنزّه معه ثلاث مرات في اليوم.
Er schläft neben meinem Bett.|ينام بجانب سريري.
Am {d} gehe ich mit ihm in den Wald.|يوم {d} أذهب معه إلى الغابة.
Um sieben Uhr weckt er die ganze Familie.|في الساعة السابعة يوقظ العائلة كلها.

Er frisst gern Fleisch und trinkt viel Wasser.|يحب أكل اللحم ويشرب ماءً كثيرًا.
Er liebt Käse, aber er darf nicht viel haben.|يحب الجبن، لكن لا يُسمح له بالكثير.
Er frisst alles, auch meine Schuhe.|يأكل كل شيء، حتى أحذيتي.
Sein Essen kostet viel Geld.|طعامه يكلّف مالًا كثيرًا.
Er hat immer Hunger.|هو جائع دائمًا.

Im Park spielt er mit seinem roten Ball.|في الحديقة يلعب بكرته الحمراء.
Er hat Angst vor Katzen, das ist lustig.|يخاف من القطط، وهذا مضحك.
Er springt gern in den See.|يحب القفز في البحيرة.
Wenn jemand klingelt, bellt er laut.|عندما يرنّ أحد الجرس، ينبح بصوت عالٍ.
Er kann schon sitzen und die Pfote geben.|يستطيع الجلوس وإعطاء يده.

Am Abend liegt er müde auf dem Sofa.|في المساء يستلقي متعبًا على الأريكة.
Die Kinder lieben ihn sehr.|الأطفال يحبونه كثيرًا.
Alle Nachbarn kennen unseren Hund.|كل الجيران يعرفون كلبنا.
Er macht viel Arbeit, aber auch viel Freude.|يحتاج إلى عمل كثير، لكنه يجلب فرحًا كثيرًا.
Ich möchte immer mit ihm zusammen sein.|أريد أن أكون معه دائمًا.

# Meine Katze
Ich habe eine Katze, sie heißt Mimi.|لديّ قطة اسمها ميمي.
Meine Katze Luna ist zwei Jahre alt.|قطتي لونا عمرها سنتان.
Bei mir wohnt eine kleine Katze.|تسكن عندي قطة صغيرة.
Meine Schwester {f} und ich haben eine Katze.|أنا وأختي {f} لدينا قطة.
Meine Katze ist sehr intelligent.|قطتي ذكية جدًا.

Sie ist grau und hat grüne Augen.|هي رمادية وعيناها خضراوان.
Sie ist ganz schwarz, nur die Füße sind weiß.|هي سوداء كلها، أرجلها فقط بيضاء.
Sie ist ein bisschen dick und langsam.|هي سمينة قليلًا وبطيئة.
Ihr Fell ist weich und orange.|فروها ناعم وبرتقالي.
Sie ist klein und wiegt nur drei Kilo.|هي صغيرة ووزنها ثلاثة كيلوغرامات فقط.

Sie schläft fast den ganzen Tag.|تنام طوال اليوم تقريبًا.
Sie sitzt gern am Fenster und sieht die Vögel.|تحب الجلوس عند النافذة ومشاهدة العصافير.
In der Nacht läuft sie durch die Wohnung.|في الليل تركض في الشقة.
Ihr Lieblingsplatz ist mein Stuhl.|مكانها المفضل هو كرسيّي.
Sie liegt am liebsten in der Sonne.|تفضّل الاستلقاء في الشمس.

Am Morgen möchte sie Milch und Fisch.|في الصباح تريد حليبًا وسمكًا.
Sie frisst nur teures Essen.|لا تأكل إلا الطعام الغالي.
Um sechs Uhr ruft sie: Ich habe Hunger!|في الساعة السادسة تنادي: أنا جائعة!
Sie trinkt gern frisches Wasser.|تحب شرب الماء العذب.
Ich gebe ihr zweimal am Tag zu essen.|أعطيها الطعام مرتين في اليوم.

Sie spielt mit Papier und kleinen Bällen.|تلعب بالورق وبكرات صغيرة.
Sie mag keine Hunde und kein Wasser.|لا تحب الكلاب ولا الماء.
Manchmal sitzt sie auf meinem Computer.|أحيانًا تجلس على حاسوبي.
Gestern war sie im Schrank, und ich habe sie gesucht.|أمس كانت في الخزانة، وأنا بحثت عنها.
Sie geht auf den Balkon und besucht die Nachbarn.|تخرج إلى الشرفة وتزور الجيران.

Abends liegt sie neben mir auf dem Sofa.|في المساء تستلقي بجانبي على الأريكة.
Wenn ich traurig bin, kommt sie zu mir.|عندما أكون حزينًا، تأتي إليّ.
Ohne sie ist die Wohnung leer.|من دونها تكون الشقة فارغة.
Am {d} gehen wir zum Tierarzt.|يوم {d} نذهب إلى الطبيب البيطري.
Sie macht, was sie will.|هي تفعل ما تريد.

# Der Geburtstag
Heute hat {f} Geburtstag.|اليوم عيد ميلاد {f}.
Am {d} feiert {m} seinen Geburtstag.|يوم {d} يحتفل {m} بعيد ميلاده.
Meine Schwester wird heute zwanzig Jahre alt.|أختي تبلغ اليوم عشرين سنة.
Ich habe heute Geburtstag!|اليوم عيد ميلادي!
Wir machen eine Party zum Geburtstag.|نقيم حفلة لعيد الميلاد.

Viele Freunde kommen um sechs Uhr.|أصدقاء كثيرون يأتون في الساعة السادسة.
Wir haben fünfzehn Gäste, die Wohnung ist voll.|لدينا خمسة عشر ضيفًا، والشقة ممتلئة.
Die ganze Familie ist da, auch Oma und Opa.|العائلة كلها هنا، وكذلك جدّي وجدّتي.
Die Gäste kommen aus {c} und bringen Blumen mit.|الضيوف يأتون من {c} ويحضرون معهم أزهارًا.
Es klingelt, und die ersten Gäste sind da.|يرنّ الجرس، وها هم أول الضيوف.

Auf dem Tisch steht ein großer Kuchen.|على الطاولة كعكة كبيرة.
Der Kuchen hat viele kleine Kerzen.|على الكعكة شموع صغيرة كثيرة.
Meine Mutter backt einen Kuchen mit Erdbeeren.|أمي تخبز كعكة بالفراولة.
Es gibt Kuchen, Salat und kleine Brote.|يوجد كعك وسلطة وشطائر صغيرة.
Alle möchten ein Stück Schokoladenkuchen.|الجميع يريدون قطعة من كعكة الشوكولاتة.

Wir singen zusammen ein Lied.|نغنّي معًا أغنية.
Die Musik ist laut, und alle tanzen.|الموسيقى عالية والجميع يرقصون.
Wir spielen lustige Spiele im Garten.|نلعب ألعابًا مسلية في الحديقة.
Überall hängen rote und blaue Ballons.|في كل مكان بالونات حمراء وزرقاء.
Mein Onkel erzählt eine alte Geschichte.|عمّي يحكي قصة قديمة.

Es gibt viele Geschenke: Bücher, Parfüm und eine Uhr.|توجد هدايا كثيرة: كتب وعطر وساعة.
Das schönste Geschenk ist ein neues Fahrrad.|أجمل هدية هي دراجة جديدة.
In einem Paket ist ein warmer Pullover.|في إحدى العلب سترة صوف دافئة.
Mein Geschenk ist klein, aber es kommt von Herzen.|هديتي صغيرة، لكنها من القلب.
Ein Geschenk ist sehr groß, was ist das?|إحدى الهدايا كبيرة جدًا، ما هي؟

Um Mitternacht gehen die letzten Gäste.|في منتصف الليل يذهب آخر الضيوف.
Danke für den schönen Tag!|شكرًا على هذا اليوم الجميل!
Wir machen noch ein Foto zusammen.|نلتقط صورة أخرى معًا.
Am nächsten Tag müssen wir viel putzen.|في اليوم التالي يجب أن ننظّف كثيرًا.
Alle sind glücklich und lachen.|الجميع سعداء ويضحكون.

# Kleidung kaufen
Ich brauche neue Kleidung.|أحتاج إلى ملابس جديدة.
Heute gehe ich mit {f} einkaufen.|اليوم أذهب للتسوّق مع {f}.
Am {d} suche ich ein Geschenk für {m}.|يوم {d} أبحث عن هدية من أجل {m}.
In {c} gibt es ein großes Kaufhaus.|في {c} يوجد متجر كبير.
Der Winter kommt, und meine Jacke ist alt.|الشتاء قادم، وسترتي قديمة.

Das Geschäft ist groß und hat drei Etagen.|المحل كبير وفيه ثلاثة طوابق.
Im Fenster sehe ich einen schönen Mantel.|في الواجهة أرى معطفًا جميلًا.
Eine Verkäuferin fragt: Kann ich Ihnen helfen?|البائعة تسأل: هل يمكنني مساعدتك؟
Heute ist alles billiger, und es ist sehr voll.|اليوم كل شيء أرخص، والمحل مزدحم جدًا.
Ich gehe zuerst in den zweiten Stock.|أذهب أولًا إلى الطابق الثاني.

Ich suche eine blaue Hose in Größe vierzig.|أبحث عن سروال أزرق مقاس أربعين.
Ich möchte einen warmen Pullover kaufen.|أريد أن أشتري سترة صوف دافئة.
Ich brauche ein weißes Hemd für eine Hochzeit.|أحتاج إلى قميص أبيض لحفل زفاف.
Ich suche bequeme Schuhe für die Arbeit.|أبحث عن حذاء مريح للعمل.
Ich nehme drei T-Shirts und eine Mütze.|آخذ ثلاثة قمصان قصيرة وقبعة.

Das ist leider zu klein, ich brauche es größer.|هذا صغير جدًا للأسف، أحتاج إلى مقاس أكبر.
Die Farbe gefällt mir nicht so gut.|اللون لا يعجبني كثيرًا.
Ich probiere alles an und sehe in den Spiegel.|أجرّب كل شيء وأنظر في المرآة.
Haben Sie das auch in Schwarz, frage ich.|أسأل: هل لديكم هذا بالأسود أيضًا؟
Das passt sehr gut und ist bequem.|هذا يناسبني جيدًا وهو مريح.

Wie viel kostet das? Nur dreißig Euro!|كم ثمن هذا؟ ثلاثون يورو فقط!
Der Preis ist gut, ich nehme es.|السعر جيد، سآخذه.
Das kostet hundert Euro, das ist zu teuer.|ثمنه مئة يورو، وهذا غالٍ جدًا.
An der Kasse bezahle ich mit Karte.|عند الصندوق أدفع بالبطاقة.
Ich überlege kurz und zähle mein Geld.|أفكّر قليلًا وأعدّ نقودي.

Zu Hause zeige ich alles meiner Mutter.|في البيت أري أمي كل شيء.
Ich bin müde vom Einkaufen und trinke einen Kaffee.|أنا متعب من التسوّق وأشرب قهوة.
Morgen trage ich meine neuen Sachen.|غدًا ألبس ملابسي الجديدة.
Jetzt habe ich kein Geld mehr.|الآن لم تبقَ لديّ نقود.
Mit einer großen Tasche gehe ich nach Hause.|أعود إلى البيت بحقيبة كبيرة.

# Auf dem Markt
Am {d} ist in {c} Markt.|يوم {d} يوجد سوق في {c}.
Ich gehe gern auf den Markt.|أحب الذهاب إلى السوق.
Der Markt beginnt schon um sieben Uhr.|يبدأ السوق منذ الساعة السابعة.
Heute bin ich mit meiner Oma auf dem Markt.|اليوم أنا في السوق مع جدّتي.
Auf dem Markt gibt es immer frische Sachen.|في السوق توجد دائمًا أشياء طازجة.

Es ist laut, und überall sind Menschen.|يوجد ضجيج، والناس في كل مكان.
Es riecht nach Blumen und frischem Brot.|توجد رائحة الأزهار والخبز الطازج.
Die Verkäufer rufen: Heute alles billig!|الباعة ينادون: اليوم كل شيء رخيص!
Ich habe einen großen Korb dabei.|معي سلة كبيرة.
Die Farben sind schön: rot, gelb und grün.|الألوان جميلة: أحمر وأصفر وأخضر.

Zuerst kaufe ich Tomaten und Gurken.|أولًا أشتري الطماطم والخيار.
Ein Kilo Orangen kostet zwei Euro.|كيلو البرتقال بيورويين.
Die Erdbeeren sind süß, ich darf eine probieren.|الفراولة حلوة، ويُسمح لي بتذوّق واحدة.
Ich hätte gern ein Pfund Karotten, sage ich.|أقول: أريد نصف كيلو من الجزر من فضلك.
Die Kartoffeln kommen direkt vom Bauern.|البطاطس تأتي مباشرة من الفلاح.

Eine Frau verkauft Honig und Eier.|امرأة تبيع العسل والبيض.
Beim Bäcker nehme ich ein dunkles Brot.|من الخبّاز آخذ خبزًا أسمر.
Der Käse kommt aus Frankreich und schmeckt stark.|الجبن من فرنسا وطعمه قوي.
Für {f} kaufe ich gelbe Blumen.|من أجل {f} أشتري أزهارًا صفراء.
Ein Mann verkauft Oliven und gibt mir eine.|رجل يبيع الزيتون ويعطيني حبة.

Der Verkäufer fragt: Möchten Sie noch etwas?|البائع يسأل: هل تريد شيئًا آخر؟
Das macht zusammen zwölf Euro, sagt der Mann.|الرجل يقول: المجموع اثنا عشر يورو.
Ich treffe meinen Nachbarn, und wir reden kurz.|ألتقي بجاري ونتحدث قليلًا.
Hier kann ich nicht mit Karte bezahlen.|هنا لا أستطيع أن أدفع بالبطاقة.
Danke, das ist alles, sage ich.|أقول: شكرًا، هذا كل شيء.

Mein Korb ist jetzt voll und schwer.|سلتي الآن ممتلئة وثقيلة.
Zu Hause mache ich einen großen Salat.|في البيت أحضّر سلطة كبيرة.
Um ein Uhr ist der Markt zu Ende.|في الساعة الواحدة ينتهي السوق.
Nächste Woche komme ich wieder.|الأسبوع القادم سأعود.
Dann trinke ich noch einen Tee am Marktplatz.|ثم أشرب شايًا في ساحة السوق.

# Musik
Ich höre jeden Tag Musik.|أستمع كل يوم إلى الموسيقى.
Musik ist sehr wichtig in meinem Leben.|الموسيقى مهمة جدًا في حياتي.
Mein Freund {m} macht gern Musik.|صديقي {m} يحب أن يعزف الموسيقى.
Am {d} habe ich Musikunterricht.|يوم {d} لديّ درس موسيقى.
Ohne Musik kann ich nicht leben.|لا أستطيع أن أعيش من دون موسيقى.

Ich spiele seit einem Jahr Klavier.|أعزف على البيانو منذ سنة.
Ich lerne Gitarre, das ist nicht leicht.|أتعلّم الغيتار، وهذا ليس سهلًا.
Ich kann nicht singen, aber ich singe trotzdem.|لا أجيد الغناء، لكنني أغنّي رغم ذلك.
Ich spiele kein Instrument, ich höre nur zu.|لا أعزف على أي آلة، أستمع فقط.
Ich möchte gern Geige lernen.|أودّ أن أتعلّم الكمان.

Meine Lieblingslieder sind alt und langsam.|أغانيّ المفضلة قديمة وبطيئة.
Ich mag laute und schnelle Musik.|أحب الموسيقى الصاخبة والسريعة.
Ich höre gern Lieder aus Algerien.|أحب الاستماع إلى أغانٍ من الجزائر.
Ich höre jetzt oft deutsche Lieder.|أستمع الآن كثيرًا إلى أغانٍ ألمانية.
Klassische Musik macht mich ruhig.|الموسيقى الكلاسيكية تهدّئني.

Im Bus habe ich immer meine Kopfhörer dabei.|في الحافلة تكون سمّاعاتي معي دائمًا.
In der Küche tanze ich zu lauter Musik.|في المطبخ أرقص على موسيقى عالية.
Beim Lernen höre ich leise Musik.|أثناء الدراسة أستمع إلى موسيقى هادئة.
Im Auto singen wir alle zusammen.|في السيارة نغنّي كلنا معًا.
Am Abend mache ich das Radio an.|في المساء أشغّل الراديو.

Nächsten Monat gehe ich in {c} auf ein Konzert.|الشهر القادم أذهب إلى حفلة موسيقية في {c}.
{f} singt in einer kleinen Band.|{f} تغنّي في فرقة صغيرة.
Mein Vater hat viele alte Platten.|أبي لديه أسطوانات قديمة كثيرة.
Meine Nachbarn finden meine Musik zu laut.|جيراني يجدون موسيقاي عالية جدًا.
Die Karten für das Konzert sind teuer.|تذاكر الحفلة غالية.

Mit Musik lerne ich viele neue Wörter.|مع الموسيقى أتعلّم كلمات جديدة كثيرة.
Ein gutes Lied macht den Tag schöner.|الأغنية الجيدة تجعل اليوم أجمل.
Bei Musik vergesse ich die Zeit.|مع الموسيقى أنسى الوقت.
Musik verbindet alle Menschen.|الموسيقى تجمع كل الناس.
Und welche Musik hörst du gern?|وأنت، أي موسيقى تحب أن تسمع؟

# In der Bibliothek
Ich gehe oft in die Bibliothek.|أذهب كثيرًا إلى المكتبة.
Am {d} lerne ich mit {m} in der Bibliothek.|يوم {d} أدرس مع {m} في المكتبة.
Die Bibliothek in {c} ist sehr groß.|المكتبة في {c} كبيرة جدًا.
Zu Hause ist es laut, ich lerne in der Bibliothek.|في البيت يوجد ضجيج، فأدرس في المكتبة.
Heute besuche ich zum ersten Mal die Bibliothek.|اليوم أزور المكتبة لأول مرة.

Hier ist es ruhig, man darf nicht laut sprechen.|المكان هادئ، ولا يُسمح بالكلام بصوت عالٍ.
Es gibt tausend Bücher und viele Zeitungen.|يوجد ألف كتاب وجرائد كثيرة.
Die Tische sind groß und die Lampen hell.|الطاولات كبيرة والمصابيح مضيئة.
Am Eingang gebe ich meine Tasche ab.|عند المدخل أسلّم حقيبتي.
Fast alle Plätze sind schon besetzt.|كل الأماكن تقريبًا محجوزة.

Ich suche ein einfaches Buch auf Deutsch.|أبحث عن كتاب سهل بالألمانية.
Ich möchte ein Buch über Tiere lesen.|أريد أن أقرأ كتابًا عن الحيوانات.
Ich finde ein altes Kochbuch mit Bildern.|أجد كتاب طبخ قديمًا فيه صور.
Ich brauche ein Wörterbuch.|أحتاج إلى قاموس.
Ich lese gern spannende Geschichten.|أحب قراءة القصص المشوّقة.

Eine Frau hilft mir und zeigt mir das Regal.|امرأة تساعدني وتريني الرف.
Das Buch steht ganz oben, ich brauche Hilfe.|الكتاب في الأعلى، أحتاج إلى مساعدة.
Der Mann am Computer findet den Titel schnell.|الرجل على الحاسوب يجد العنوان بسرعة.
Leider ist das Buch heute nicht da.|للأسف الكتاب غير موجود اليوم.
Entschuldigung, wo finde ich dieses Buch?|عفوًا، أين أجد هذا الكتاب؟

Ich sitze am Fenster und lese zwei Stunden.|أجلس عند النافذة وأقرأ ساعتين.
Neben mir schreibt eine Studentin sehr schnell.|بجانبي طالبة تكتب بسرعة كبيرة.
Ich schreibe neue Wörter in mein Heft.|أكتب كلمات جديدة في دفتري.
Ein Kind liest leise mit seinem Vater.|طفل يقرأ بصوت منخفض مع أبيه.
Plötzlich klingelt ein Handy, und alle sehen hin.|فجأة يرنّ هاتف، والجميع ينظرون إليه.

Mit meiner Karte kann ich drei Bücher mitnehmen.|ببطاقتي أستطيع أن آخذ ثلاثة كتب.
In vier Wochen bringe ich die Bücher zurück.|بعد أربعة أسابيع أعيد الكتب.
Die Bibliothek schließt um acht Uhr.|تغلق المكتبة في الساعة الثامنة.
Die Karte kostet zehn Euro im Jahr.|ثمن البطاقة عشرة يورو في السنة.
Am Abend lese ich zu Hause weiter.|في المساء أواصل القراءة في البيت.

# Mein Handy
Mein Handy ist immer in meiner Tasche.|هاتفي دائمًا في حقيبتي.
Ich habe seit {d} ein neues Handy.|لديّ هاتف جديد منذ {d}.
Oh nein, wo ist mein Handy?|يا للأسف، أين هاتفي؟
Heute ist mein Handy kaputt.|هاتفي معطّل اليوم.
Ich benutze mein Handy jeden Tag.|أستعمل هاتفي كل يوم.

Es ist schwarz und ziemlich groß.|هو أسود وكبير نوعًا ما.
Es ist alt, aber es funktioniert meistens gut.|هو قديم، لكنه يعمل جيدًا في الغالب.
Es war teuer, ich passe gut auf.|كان غاليًا، فأعتني به جيدًا.
Es ist ein Geschenk von {m}.|هو هدية من {m}.
Es hat eine gute Kamera.|فيه كاميرا جيدة.

Am Morgen lese ich die Nachrichten.|في الصباح أقرأ الأخبار.
Ich telefoniere oft mit meiner Mutter.|أتصل كثيرًا بأمي.
Ich schreibe {f} jeden Tag eine Nachricht.|أكتب إلى {f} رسالة كل يوم.
Mit dem Handy höre ich Musik im Bus.|بالهاتف أستمع إلى الموسيقى في الحافلة.
Ich mache viele Fotos von meinem Essen.|ألتقط صورًا كثيرة لطعامي.

Mit einer App lerne ich Deutsch.|أتعلّم الألمانية بتطبيق.
Ich suche den Weg auf der Karte.|أبحث عن الطريق في الخريطة.
Ich sehe das Wetter für morgen.|أرى حالة الطقس ليوم غد.
Im Bett sehe ich noch kurze Videos.|في السرير أشاهد أيضًا فيديوهات قصيرة.
Ich kaufe damit eine Fahrkarte.|أشتري به تذكرة.

Nach einem Tag ist der Akku leer.|بعد يوم تفرغ البطارية.
Leider vergesse ich oft das Kabel.|للأسف أنسى الشاحن كثيرًا.
Es klingelt immer im falschen Moment.|يرنّ دائمًا في اللحظة غير المناسبة.
Ohne Internet kann ich nicht viel machen.|من دون إنترنت لا أستطيع أن أفعل الكثير.
Mein Bruder kennt meine Nummer nicht.|أخي لا يعرف رقمي.

Beim Essen lege ich das Handy weg.|أثناء الأكل أضع الهاتف جانبًا.
In der Nacht mache ich es aus.|في الليل أطفئه.
Am Sonntag möchte ich einen Tag ohne Handy leben.|يوم الأحد أريد أن أعيش يومًا بلا هاتف.
Vielleicht benutze ich es zu viel.|ربما أستعمله أكثر من اللازم.
Zum Glück kostet es nur zehn Euro im Monat.|لحسن الحظ يكلّف عشرة يورو فقط في الشهر.

# Im Kino
Heute Abend gehe ich ins Kino.|هذا المساء أذهب إلى السينما.
Am {d} sind die Karten im Kino billig.|يوم {d} تكون تذاكر السينما رخيصة.
{f} fragt: Kommst du mit ins Kino?|{f} تسأل: هل تأتي معي إلى السينما؟
Es regnet, wir gehen ins Kino.|المطر ينزل، فنذهب إلى السينما.
In {c} gibt es ein altes, kleines Kino.|في {c} توجد سينما قديمة وصغيرة.

Der Film beginnt um acht Uhr.|يبدأ الفيلم في الساعة الثامنة.
Wir treffen uns um sieben Uhr vor dem Kino.|نلتقي في الساعة السابعة أمام السينما.
{m} kommt zu spät, und ich warte.|{m} يتأخر، وأنا أنتظر.
Viele Leute stehen vor der Kasse.|ناس كثيرون يقفون أمام شباك التذاكر.
Wir haben noch eine halbe Stunde Zeit.|ما زال لدينا نصف ساعة.

Zwei Karten kosten achtzehn Euro.|ثمن تذكرتين ثمانية عشر يورو.
Zwei Karten, bitte, sage ich an der Kasse.|أقول عند الشباك: تذكرتين من فضلك.
Ich habe die Karten schon im Internet gekauft.|اشتريت التذاكر من الإنترنت.
Wir nehmen Plätze in der letzten Reihe.|نأخذ أماكن في الصف الأخير.
Wir sitzen in der Mitte, das ist perfekt.|نجلس في الوسط، وهذا ممتاز.

Ich kaufe noch eine Cola und Popcorn.|أشتري أيضًا كولا وفشارًا.
Dann geht das Licht aus, und alle sind still.|ثم ينطفئ الضوء ويسكت الجميع.
Vor mir sitzt ein sehr großer Mann.|يجلس أمامي رجل طويل جدًا.
Zuerst kommt lange Werbung.|أولًا تأتي إعلانات طويلة.
Mein Stuhl ist weich und bequem.|مقعدي ناعم ومريح.

Der Film ist lustig, und wir lachen laut.|الفيلم مضحك، ونضحك بصوت عالٍ.
Der Film ist traurig, und ich muss weinen.|الفيلم حزين، ولا أستطيع أن أمنع دموعي.
Der Film ist auf Deutsch, ich verstehe schon viel.|الفيلم بالألمانية، وأصبحت أفهم الكثير.
Der Film ist spannend, ich vergesse mein Popcorn.|الفيلم مشوّق، فأنسى الفشار.
Der Film ist langweilig, jemand schläft schon.|الفيلم ممل، وأحدهم نائم.

Nach dem Film trinken wir noch etwas.|بعد الفيلم نشرب شيئًا.
Auf dem Weg nach Hause reden wir über den Film.|في الطريق إلى البيت نتحدث عن الفيلم.
Um elf Uhr nehme ich den letzten Bus.|في الساعة الحادية عشرة آخذ آخر حافلة.
Zu Hause kann ich nicht schlafen.|في البيت لا أستطيع النوم.
Nächste Woche sehen wir einen anderen Film.|الأسبوع القادم نشاهد فيلمًا آخر.

# Im Hotel
Wir kommen am Abend im Hotel an.|نصل إلى الفندق في المساء.
Ich bin für drei Tage in {c} im Hotel.|أنا في فندق في {c} لثلاثة أيام.
Unser Hotel liegt im Zentrum von {c}.|فندقنا يقع في مركز {c}.
Am {d} beginnt mein kleiner Urlaub im Hotel.|يوم {d} تبدأ عطلتي الصغيرة في الفندق.
Das Hotel ist alt und sehr schön.|الفندق قديم وجميل جدًا.

Guten Abend, ich habe ein Zimmer reserviert.|مساء الخير، لقد حجزت غرفة.
Die Frau am Empfang ist sehr nett.|المرأة في الاستقبال لطيفة جدًا.
Der Mann fragt nach meinem Namen und meinem Pass.|الرجل يسأل عن اسمي وجواز سفري.
Haben Sie noch ein Zimmer frei, frage ich.|أسأل: هل لديكم غرفة شاغرة؟
Am Empfang bekomme ich den Schlüssel.|في الاستقبال أستلم المفتاح.

Mein Zimmer hat die Nummer zwölf.|رقم غرفتي اثنا عشر.
Das Zimmer ist im vierten Stock.|الغرفة في الطابق الرابع.
Der Aufzug ist kaputt, ich nehme die Treppe.|المصعد معطّل، فأصعد الدرج.
Ein junger Mann trägt meinen Koffer nach oben.|شاب يحمل حقيبتي إلى الأعلى.
Ich finde das Zimmer am Ende vom Flur.|أجد الغرفة في آخر الممر.

Das Bett ist groß und weich.|السرير كبير وناعم.
Das Zimmer ist klein, aber sauber.|الغرفة صغيرة لكنها نظيفة.
Vom Balkon sehe ich die ganze Stadt.|من الشرفة أرى المدينة كلها.
Im Bad liegen frische Handtücher.|في الحمّام مناشف نظيفة.
Das Fenster ist offen, und ich höre Musik.|النافذة مفتوحة، وأسمع موسيقى.

Das Frühstück gibt es von sieben bis zehn Uhr.|الفطور من الساعة السابعة إلى العاشرة.
Zum Frühstück gibt es Eier, Käse und Obst.|في الفطور يوجد بيض وجبن وفواكه.
Das Hotel hat ein kleines Schwimmbad.|في الفندق مسبح صغير.
In der Nacht ist es sehr ruhig.|في الليل يكون المكان هادئًا جدًا.
Leider funktioniert das Internet nicht gut.|للأسف الإنترنت لا يعمل جيدًا.

Eine Nacht kostet achtzig Euro.|ثمن الليلة ثمانون يورو.
Am letzten Tag gebe ich den Schlüssel zurück.|في اليوم الأخير أعيد المفتاح.
Ich schlafe wunderbar in diesem Hotel.|أنام نومًا رائعًا في هذا الفندق.
Ich schreibe {f}: Das Hotel ist toll!|أكتب إلى {f}: الفندق رائع!
Wir möchten gern noch einen Tag bleiben.|نودّ أن نبقى يومًا آخر.

# Meine Nachbarn
In meinem Haus wohnen acht Familien.|في مبناي تسكن ثماني عائلات.
Ich kenne alle meine Nachbarn.|أعرف كل جيراني.
Meine Nachbarn sind sehr verschieden.|جيراني مختلفون جدًا.
Seit {d} habe ich neue Nachbarn.|منذ {d} لديّ جيران جدد.
In unserem Haus ist immer etwas los.|في مبنانا يحدث دائمًا شيء ما.

Unten wohnt eine alte Frau mit zwei Katzen.|في الأسفل تسكن امرأة مسنّة مع قطتين.
Neben mir wohnt {m}, er ist Student.|يسكن بجانبي {m}، وهو طالب.
Über mir wohnt eine Familie mit drei Kindern.|فوقي تسكن عائلة لديها ثلاثة أطفال.
Im ersten Stock wohnt ein Lehrer.|في الطابق الأول يسكن معلّم.
Gegenüber wohnt {f} mit ihrem Mann.|في الجهة المقابلة تسكن {f} مع زوجها.

Die Kinder spielen oft im Hof.|الأطفال يلعبون كثيرًا في الفناء.
Ein Nachbar spielt abends laut Klavier.|أحد الجيران يعزف البيانو مساءً بصوت عالٍ.
Herr Müller repariert alles im Haus.|السيد مولر يصلّح كل شيء في المبنى.
Eine Nachbarin hat einen sehr großen Hund.|إحدى الجارات لديها كلب كبير جدًا.
Frau Schmidt weiß immer alles.|السيدة شميت تعرف دائمًا كل شيء.

Wir sagen immer guten Tag auf der Treppe.|نقول دائمًا نهارك سعيد على الدرج.
Manchmal brauche ich Eier und klingle nebenan.|أحيانًا أحتاج إلى بيض فأدقّ باب الجيران.
Letzte Woche haben wir im Hof gegrillt.|الأسبوع الماضي شوينا اللحم في الفناء.
Einmal im Monat putzen wir zusammen die Treppe.|مرة في الشهر ننظّف الدرج معًا.
Im Urlaub gießen die Nachbarn meine Blumen.|في العطلة يسقي الجيران أزهاري.

Nach zehn Uhr muss es im Haus ruhig sein.|بعد الساعة العاشرة يجب أن يكون المبنى هادئًا.
Am Sonntag riecht es überall nach gutem Essen.|يوم الأحد توجد رائحة طعام طيبة في كل مكان.
Ich trage oft die Taschen für eine alte Nachbarin.|كثيرًا ما أحمل الحقائب لجارة مسنّة.
Der Aufzug ist klein, dort treffen wir uns oft.|المصعد صغير، وهناك نلتقي كثيرًا.
Ein Nachbar nimmt meine Pakete an.|أحد الجيران يستلم طرودي.

Ich finde gute Nachbarn sehr wichtig.|أرى أن الجيران الجيدين مهمون جدًا.
So sind wir wie eine große Familie.|هكذا نحن مثل عائلة كبيرة.
Manchmal gibt es Streit, aber nicht lange.|أحيانًا يوجد خلاف، لكن ليس طويلًا.
Hier fühle ich mich nie allein.|هنا لا أشعر أبدًا بالوحدة.
Mit den Nachbarn spreche ich viel Deutsch.|مع الجيران أتكلم الألمانية كثيرًا.

# Der Winter
Es ist Winter, und in {c} ist es kalt.|نحن في الشتاء، والجو بارد في {c}.
Der Winter ist meine Lieblingszeit.|الشتاء هو فصلي المفضل.
Heute sehe ich den ersten Schnee.|اليوم أرى أول ثلج.
Im Januar sind die Tage kurz.|في جانفي تكون الأيام قصيرة.
Ich mag den Winter nicht so gern.|لا أحب الشتاء كثيرًا.

Am Morgen ist alles weiß.|في الصباح كل شيء أبيض.
Es sind minus fünf Grad.|الحرارة خمس درجات تحت الصفر.
Um vier Uhr ist es schon dunkel.|في الساعة الرابعة يحلّ الظلام.
Auf den Autos liegt viel Schnee.|على السيارات ثلج كثير.
Der Wind ist kalt und stark.|الريح باردة وقوية.

Ich trage einen dicken Mantel und einen Schal.|ألبس معطفًا سميكًا ووشاحًا.
Meine Hände sind kalt, wo sind die Handschuhe?|يداي باردتان، أين القفازات؟
Ich ziehe warme Stiefel an.|ألبس حذاءً طويلًا دافئًا.
Meine Mütze ist rot und sehr warm.|قبعتي حمراء ودافئة جدًا.
Ohne Jacke kann man nicht nach draußen gehen.|من دون سترة لا يمكن الخروج.

Die Kinder machen einen großen Schneemann.|الأطفال يصنعون رجل ثلج كبيرًا.
{m} und ich gehen auf den Berg.|أنا و{m} نصعد إلى الجبل.
Der See ist gefroren, viele Leute stehen auf dem Eis.|البحيرة متجمّدة، وناس كثيرون يقفون على الجليد.
Die Straße ist glatt, ich gehe langsam.|الشارع زلق، فأمشي ببطء.
Die Vögel suchen Futter im Garten.|العصافير تبحث عن الطعام في الحديقة.

Zu Hause mache ich die Heizung an.|في البيت أشغّل التدفئة.
Ich trinke heißen Tee mit Zitrone.|أشرب شايًا ساخنًا بالليمون.
{f} kocht eine warme Suppe für uns.|{f} تطبخ لنا حساءً دافئًا.
Ich sitze unter einer Decke und lese.|أجلس تحت غطاء وأقرأ.
Am {d} backen wir Kekse.|يوم {d} نخبز البسكويت.

Bald kommt der Frühling.|قريبًا يأتي الربيع.
In der Nacht ist es ganz still.|في الليل يكون الهدوء تامًا.
Ich warte auf die Sonne.|أنتظر الشمس.
Dann ist auch der Winter schön.|عندها يكون الشتاء جميلًا أيضًا.
Im Winter schlafe ich länger als im Sommer.|في الشتاء أنام أطول مما أنام في الصيف.

# Der Sommer
Endlich ist es Sommer!|أخيرًا جاء الصيف!
Im Sommer ist {c} besonders schön.|في الصيف تكون {c} جميلة جدًا.
Ich freue mich das ganze Jahr auf den Sommer.|أنتظر الصيف بفرح طوال السنة.
Es ist August, und ich habe Ferien.|نحن في أوت، وأنا في عطلة.
Im Sommer stehe ich gern früh auf.|في الصيف أحب الاستيقاظ باكرًا.

Es sind dreißig Grad, und die Sonne scheint.|الحرارة ثلاثون درجة والشمس مشرقة.
Die Tage sind lang und die Nächte warm.|الأيام طويلة والليالي دافئة.
Es ist sehr heiß, ich suche den Schatten.|الجو حار جدًا، فأبحث عن الظل.
Am Himmel ist keine Wolke.|لا توجد غيمة في السماء.
Bis zehn Uhr am Abend ist es hell.|يبقى الضوء حتى الساعة العاشرة مساءً.

Ich trage ein T-Shirt und eine kurze Hose.|ألبس قميصًا قصيرًا وسروالًا قصيرًا.
Meine Sonnenbrille ist leider kaputt.|نظارتي الشمسية مكسورة للأسف.
Ich trage einen Hut, denn die Sonne ist stark.|ألبس قبعة لأن الشمس قوية.
Ich gehe ohne Schuhe durch das Gras.|أمشي على العشب بلا حذاء.
Ich trinke jeden Tag drei Liter Wasser.|أشرب كل يوم ثلاثة لترات من الماء.

Am {d} fahre ich mit {m} zum See.|يوم {d} أذهب مع {m} إلى البحيرة.
Am Nachmittag gehen wir ins Schwimmbad.|بعد الظهر نذهب إلى المسبح.
Die Kinder spielen mit Wasser im Garten.|الأطفال يلعبون بالماء في الحديقة.
Wir machen eine Tour mit dem Fahrrad.|نقوم بجولة بالدراجة.
Ich liege im Garten und mache nichts.|أستلقي في الحديقة ولا أفعل شيئًا.

Ich esse jeden Tag ein Eis.|آكل المثلجات كل يوم.
Wir essen kalte Melone und Kirschen.|نأكل بطيخًا باردًا وكرزًا.
Am Abend grillen wir Gemüse und Fleisch.|في المساء نشوي الخضر واللحم.
Im Garten sind die Tomaten schon rot.|في الحديقة أصبحت الطماطم حمراء.
{f} macht eine kalte Limonade für alle.|{f} تحضّر ليمونادة باردة للجميع.

In der Nacht sitzen wir auf dem Balkon.|في الليل نجلس على الشرفة.
Der Sommer geht immer zu schnell vorbei.|الصيف يمرّ دائمًا بسرعة كبيرة.
In der Nacht kann ich nicht gut schlafen.|في الليل لا أستطيع أن أنام جيدًا.
Von mir aus kann es immer Sommer sein.|بالنسبة إليّ، يمكن أن يكون الصيف دائمًا.
Ich mache viele Fotos für den Winter.|ألتقط صورًا كثيرة من أجل الشتاء.

# Der Haushalt
Heute muss ich die Wohnung putzen.|اليوم يجب أن أنظّف الشقة.
Am {d} machen wir immer den Haushalt.|يوم {d} نقوم دائمًا بأعمال البيت.
Meine Wohnung ist sehr unordentlich.|شقتي غير مرتّبة أبدًا.
Morgen kommt {f}, und hier ist alles schmutzig.|غدًا تأتي {f}، وكل شيء هنا متسخ.
Putzen macht keinen Spaß, aber es ist wichtig.|التنظيف ليس ممتعًا، لكنه مهم.

Zuerst öffne ich alle Fenster.|أولًا أفتح كل النوافذ.
Ich mache Musik an und beginne in der Küche.|أشغّل الموسيقى وأبدأ بالمطبخ.
Ich nehme einen Eimer mit warmem Wasser.|آخذ دلوًا فيه ماء دافئ.
Zuerst räume ich die Spielsachen auf.|أولًا أرتّب الألعاب.
Ich mache mir einen Plan auf Papier.|أكتب لنفسي خطة على الورق.

Ich spüle die Teller und die Gläser.|أغسل الصحون والكؤوس.
Der Kühlschrank ist leer, ich mache ihn sauber.|الثلاجة فارغة، فأنظّفها.
Ich bringe den Müll nach unten.|أنزل القمامة إلى الأسفل.
In der Küche wasche ich den Boden.|في المطبخ أغسل الأرضية.
Auf dem Herd ist noch Suppe von gestern.|على الموقد ما زال هناك حساء من أمس.

Dann putze ich das Bad.|ثم أنظّف الحمّام.
{m} hilft mir und saugt den Teppich.|{m} يساعدني وينظّف السجادة بالمكنسة الكهربائية.
Der Staubsauger ist alt und sehr laut.|المكنسة الكهربائية قديمة وصوتها عالٍ جدًا.
Ich mache das Bett und falte die Decken.|أرتّب السرير وأطوي الأغطية.
Unter dem Sofa finde ich zwei Euro.|تحت الأريكة أجد يورويين.

Die Waschmaschine läuft schon seit einer Stunde.|الغسالة تعمل منذ ساعة.
Ich hänge die nassen Hemden auf den Balkon.|أعلّق القمصان المبلّلة على الشرفة.
Ich wasche die weiße und die bunte Wäsche.|أغسل الملابس البيضاء والملوّنة.
Eine Socke fehlt, das ist immer so.|ينقص جورب، وهذا يحدث دائمًا.
Ich bügle meine Hosen und höre Radio.|أكوي سراويلي وأستمع إلى الراديو.

Nach drei Stunden ist alles sauber.|بعد ثلاث ساعات كل شيء نظيف.
Jetzt riecht die Wohnung frisch.|الآن رائحة الشقة منعشة.
Endlich kann ich mich auf das Sofa setzen.|أخيرًا أستطيع أن أجلس على الأريكة.
Danach mache ich eine Pause und trinke Kaffee.|بعد ذلك آخذ استراحة وأشرب قهوة.
Nächste Woche muss ich das wieder machen.|الأسبوع القادم يجب أن أفعل هذا من جديد.

# Ein Brief
Liebe {f}, wie geht es dir?|عزيزتي {f}، كيف حالك؟
Lieber {m}, danke für deinen Brief.|عزيزي {m}، شكرًا على رسالتك.
Hallo {f}, endlich habe ich Zeit und schreibe dir.|مرحبًا {f}، أخيرًا لديّ وقت وأكتب إليك.
Lieber {m}, ich denke oft an dich.|عزيزي {m}، أفكّر فيك كثيرًا.
Hallo {m}, ich habe gute Nachrichten.|مرحبًا {m}، لديّ أخبار جيدة.

Ich wohne jetzt in {c}, und alles ist neu.|أسكن الآن في {c}، وكل شيء جديد.
Mir geht es sehr gut hier in {c}.|أنا بخير جدًا هنا في {c}.
Ich habe jetzt ein kleines Zimmer in {c}.|لديّ الآن غرفة صغيرة في {c}.
Seit einem Monat lebe ich in {c}.|أعيش في {c} منذ شهر.
{c} ist groß, aber ich finde schon meinen Weg.|{c} كبيرة، لكنني أصبحت أعرف طريقي.

Ich lerne jeden Tag Deutsch und mache Fortschritte.|أتعلّم الألمانية كل يوم وأتقدّم.
Ich habe schon drei neue Freunde.|لديّ الآن ثلاثة أصدقاء جدد.
Ich suche noch eine Arbeit.|ما زلت أبحث عن عمل.
Meine Kollegen sind nett und sprechen langsam.|زملائي لطفاء ويتكلمون ببطء.
Am {d} habe ich eine wichtige Prüfung.|يوم {d} لديّ امتحان مهم.

Das Wetter ist schlecht, es regnet viel.|الطقس سيئ والمطر ينزل كثيرًا.
Das Essen ist anders, aber es schmeckt mir.|الطعام مختلف، لكنه يعجبني.
Die Busse sind hier fast immer pünktlich.|الحافلات هنا في موعدها دائمًا تقريبًا.
Am Abend ist es ruhig, und ich lese viel.|في المساء يكون المكان هادئًا، وأقرأ كثيرًا.
Leider ist hier alles ziemlich teuer.|للأسف كل شيء هنا غالٍ نوعًا ما.

Wann kommst du mich besuchen?|متى تأتي لزيارتي؟
Was machst du im Sommer?|ماذا ستفعل في الصيف؟
Wie geht es deiner Familie?|كيف حال عائلتك؟
Hast du nächsten Monat Zeit?|هل لديك وقت الشهر القادم؟
Arbeitest du noch im selben Büro?|هل ما زلت تعمل في المكتب نفسه؟

Bitte schreib mir bald! Viele Grüße!|أرجو أن تكتب إليّ قريبًا! تحياتي الكثيرة!
Ich freue mich auf deine Antwort. Bis bald!|أنتظر جوابك بفرح. إلى اللقاء قريبًا!
Ich schicke dir auch ein Foto. Liebe Grüße!|أرسل إليك صورة أيضًا. مع أطيب التحيات!
Du fehlst mir sehr. Mach es gut!|أشتاق إليك كثيرًا. اعتنِ بنفسك!
Ich rufe dich am Wochenende an. Tschüss!|سأتصل بك في نهاية الأسبوع. وداعًا!
`;
const META:[string,Group,string][]=[["يومي", "alltag", "Sun"],
  ["عائلتي", "leute", "Users"],
  ["في المقهى", "essen", "Coffee"],
  ["في السوبرماركت", "essen", "ShoppingCart"],
  ["شقتي", "zuhause", "House"],
  ["غرفتي", "zuhause", "BedDouble"],
  ["في درس الألمانية", "arbeit", "GraduationCap"],
  ["الطقس", "natur", "CloudSun"],
  ["عطلة نهاية الأسبوع", "freizeit", "CalendarHeart"],
  ["أفضل صديق", "leute", "Handshake"],
  ["أفضل صديقة", "leute", "Heart"],
  ["عند الطبيب", "alltag", "Stethoscope"],
  ["في المطعم", "essen", "Utensils"],
  ["الفطور", "essen", "Croissant"],
  ["أنا أطبخ", "essen", "CookingPot"],
  ["عملي", "arbeit", "Briefcase"],
  ["في المكتب", "arbeit", "Monitor"],
  ["في القطار", "unterwegs", "TrainFront"],
  ["بالحافلة", "unterwegs", "Bus"],
  ["مدينتي", "unterwegs", "Building2"],
  ["في الحديقة", "natur", "Trees"],
  ["أمارس الرياضة", "freizeit", "Dumbbell"],
  ["كرة القدم", "freizeit", "Volleyball"],
  ["عند البحر", "natur", "Waves"],
  ["في الجبال", "natur", "Mountain"],
  ["كلبنا", "natur", "Dog"],
  ["قطتي", "natur", "Cat"],
  ["عيد الميلاد", "leute", "Cake"],
  ["شراء الملابس", "alltag", "Shirt"],
  ["في السوق", "essen", "Apple"],
  ["الموسيقى", "freizeit", "Music"],
  ["في المكتبة", "arbeit", "BookOpen"],
  ["هاتفي", "alltag", "Smartphone"],
  ["في السينما", "freizeit", "Clapperboard"],
  ["في الفندق", "unterwegs", "Hotel"],
  ["جيراني", "leute", "DoorOpen"],
  ["الشتاء", "natur", "Snowflake"],
  ["الصيف", "natur", "Umbrella"],
  ["أعمال البيت", "zuhause", "WashingMachine"],
  ["رسالة", "leute", "Mail"]];
const FILLS:Record<string,string[][]>={
  m:[["Paul", "بول"], ["Max", "ماكس"], ["Karim", "كريم"], ["Thomas", "توماس"], ["Felix", "فيليكس"], ["Amir", "أمير"], ["Lukas", "لوكاس"], ["Daniel", "دانيال"], ["Peter", "بيتر"], ["Martin", "مارتن"], ["Omar", "عمر"]],
  f:[["Anna", "آنا"], ["Julia", "يوليا"], ["Sara", "سارة"], ["Laura", "لاورا"], ["Maria", "ماريا"], ["Nora", "نورا"], ["Lena", "لينا"], ["Sophie", "صوفي"], ["Lisa", "ليزا"], ["Eva", "إيفا"], ["Amina", "أمينة"]],
  c:[["Berlin", "برلين"], ["Hamburg", "هامبورغ"], ["München", "ميونخ"], ["Leipzig", "لايبزيغ"], ["Bremen", "بريمن"], ["Dresden", "دريسدن"], ["Bonn", "بون"], ["Stuttgart", "شتوتغارت"], ["Hannover", "هانوفر"], ["Frankfurt", "فرانكفورت"], ["Wien", "فيينا"], ["Düsseldorf", "دوسلدورف"], ["Köln", "كولونيا"]],
  d:[["Montag", "الاثنين"], ["Dienstag", "الثلاثاء"], ["Mittwoch", "الأربعاء"], ["Donnerstag", "الخميس"], ["Freitag", "الجمعة"]]
};

/* 25 texts per topic. Step j of text (a,b) takes choice (a+j*b) mod 5, the last step takes b:
   so two texts of one topic never share more than one choice. */
export const TOPICS:Topic[]=[];
export const TEXTS:Text[]=[];
const upper=(s:string)=>s.replace(/(^|[.!?] )([a-zà-ÿ])/g,(_,p:string,c:string)=>p+c.toUpperCase());
RAW.trim().split(/\n*^# /m).filter(Boolean).forEach((block,t)=>{
  const nl=block.indexOf('\n'),title=block.slice(0,nl).trim();
  const steps=block.slice(nl).trim().split(/\n\s*\n/).map(s=>s.trim().split('\n').map(l=>l.split('|')));
  const topic:Topic={i:t,title,ar:META[t][0],group:META[t][1],icon:META[t][2],ids:[]};
  TOPICS.push(topic);
  for(let a=0;a<5;a++)for(let b=0;b<5;b++){
    const id=TEXTS.length,pick:Record<string,string[]>={};
    let n=id*7+t;
    for(const k in FILLS){pick[k]=FILLS[k][n%FILLS[k].length];n=Math.floor(n/3)+id*5+a}
    const lines=steps.map((s,j)=>{
      const [de,ar]=s[j<5?(a+j*b)%5:b].map((x,i)=>upper(x.replace(/\{(\w)\}/g,(_,k:string)=>pick[k][i])));
      return {de,ar};
    });
    topic.ids.push(String(id));
    TEXTS.push({id:String(id),title,lines,topic:t});
  }
});
export const plain=(t:Text)=>t.lines.map(l=>l.de).join(' ');
