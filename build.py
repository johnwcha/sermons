from pathlib import Path
import json, re, html
from PIL import Image, ImageDraw
p=Path('dist')
titles=['為什麼保羅的教導如此難以理解？','從第一世紀猶太人的背景理解保羅','保羅的拉比教育與法利賽人背景','為什麼保羅選擇向西方傳福音？','猶太人的兩大離散群體','語言差異如何影響猶太人的信仰文化？','語言障礙並不代表放棄猶太身分','拉比制度對東、西方猶太人的不同影響','拉比律法、米示拿與塔木德的形成','西方猶太人的宗教文獻：次經與偽經','口傳律法與書面傳統的差異','保羅為何選擇西方作為主要宣教地區？','西方的猶太宗教教育環境','那些試圖推翻保羅教導的猶太化派是誰？','保羅兼具東、西方猶太背景','理解保羅的關鍵：「律法」究竟指什麼？','結論：從希伯來信仰和歷史背景理解聖經']
en_titles=['Why is Paul difficult to understand?','First-century Jewish context','Rabbinic education and Pharisees','Why did Paul travel west?','The two diasporas','Language and culture','Language and Jewish identity','Rabbinic influence','Halakha, Mishnah and Talmud','Apocrypha and Pseudepigrapha','Oral and written traditions','Paul’s westward mission','Religious education in the West','Who were the Judaizers?','Paul’s dual background','What does “law” mean?','Conclusion']
en=json.loads((p/'data/english.json').read_text())
zh=(p/'data/zh.txt').read_text().strip().split('\n===\n')
assert len(en)==len(zh)==17
notes={2:'翻譯補註：Meal 在現代指一餐，但在穀物語義中指磨碎的穀物。Meal offering 為素祭、穀物祭（מִנְחָה Minchah）。利未記第2章描述細麵、油及乳香的供物，而非飯前禱告。謝飯傳統起源和英文聖經版本用詞需要另外考證。',5:'此地理分類是講者的概念性說明，並非嚴格的古代政治疆界。',9:'哈拉卡是猶太宗教法律及實踐規範的整體概念，不單指一部文獻。',16:'此為講者的詮釋框架，並非希臘文 νόμος 在保羅書信中所有用法的完整分類。'}
figures={3:('保羅的思想背景',['迦瑪列門下 · 猶太律法教育','法利賽人傳統 · 會堂','大馬士革路上遇見復活的基督','以既有文化背景傳揚福音']),5:('東西方離散群體',['西方 · 羅馬、希臘、小亞細亞、埃及','聖地 · 共同連結點','東方 · 敘利亞、美索不達米亞、巴比倫、波斯']),9:('猶太律法傳統的發展',['妥拉 Torah · 摩西五經','口傳律法與拉比傳統','米示拿 Mishnah ＋ 革馬拉 Gemara','塔木德 Talmud']),12:('西向宣教：講者的論證',['西方猶太人普遍使用希臘語','傳統拉比教育較難深入西方社區','保羅熟悉希臘語及猶太宗教傳統','西方會堂歡迎保羅','福音廣泛傳播']),15:('保羅雙重文化背景',['西方 · 大數、希臘語、希臘文化','聖地 · 迦瑪列、法利賽人、希伯來語','跨文化傳講福音']),16:('νόμος · Nomos',['摩西律法 Torah · 神所賜的誡命','拉比律法 Rabbinic Law · 傳統與規範','按上下文及聽眾背景判斷'])}
for num,(title,items) in figures.items():
    h=100+len(items)*78
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 {h}" role="img"><title>{html.escape(title)}</title><rect width="760" height="{h}" rx="20" fill="#f6ebd6"/><text x="380" y="38" text-anchor="middle" font-size="24" fill="#503b25" font-family="sans-serif">{html.escape(title)}</text>'
    for i,t in enumerate(items):
        y=60+i*78
        svg+=f'<rect x="45" y="{y}" width="670" height="56" rx="10" fill="#fffaf0" stroke="#ac8e61"/><text x="380" y="{y+34}" text-anchor="middle" font-size="19" font-family="sans-serif" fill="#503b25">{html.escape(t)}</text>'
        if i<len(items)-1:svg+=f'<path d="M380 {y+56}v16m-6 -6 6 6 6 -6" stroke="#8c6940" fill="none" stroke-width="2"/>'
    (p/f'assets/diagram-{num}.svg').write_text(svg+'</svg>')
glossary=[['Diaspora','διασπορά','離散、散居'],['Eastern Diaspora','','東方離散群體'],['Western Diaspora','','西方離散群體'],['Hellenistic Period','','希臘化時期'],['Pauline Church','','保羅式教會'],['Constantinian Church','','君士坦丁式教會'],['Pharisees','','法利賽人'],['Rabbi','רַבִּי','拉比'],['Yeshua','יֵשׁוּעַ','耶穌'],['Ruach HaKodesh','רוּחַ הַקֹּדֶשׁ','聖靈'],['Tanakh','תנ״ך','希伯來聖經'],['Septuagint','LXX','七十士譯本'],['Torah','תּוֹרָה','妥拉、律法'],['Halakha','הֲלָכָה','哈拉卡、猶太宗教法律'],['Mishnah','מִשְׁנָה','米示拿'],['Gemara','גְּמָרָא','革馬拉'],['Talmud','תַּלְמוּד','塔木德'],['Yeshiva','יְשִׁיבָה','猶太宗教學校'],['Apocrypha','','次經'],['Pseudepigrapha','','偽經'],['Judaizers','','猶太化派'],['Nomos','νόμος','律法']]
photos={5:['第二聖殿重建模型','古代猶太離散地圖'],6:['西坡里考古遺址','拿撒勒','希伯來聖經手稿','七十士譯本手稿'],7:['希臘文猶太墓碑','七枝燈臺墓碑','希伯來文墓碑'],8:['公元70年耶路撒冷圍城','提多凱旋門浮雕'],10:['巴比倫塔木德','希臘文次經'],15:['大數古羅馬遺址','使徒保羅肖像']}
for n,labels in photos.items():
    for i,label in enumerate(labels):
        # offline-ready, clearly labeled placeholders for original chat images
        (p/f'assets/photo-{n}-{i}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270"><rect width="480" height="270" rx="12" fill="#e8ddc6"/><path d="M40 210L145 100l70 75 65-55 160 90Z" fill="#c5b493"/><circle cx="365" cy="64" r="28" fill="#d5bd8a"/><text x="240" y="238" font-family="sans-serif" font-size="20" text-anchor="middle" fill="#503b25">{html.escape(label)}</text><text x="240" y="260" font-family="sans-serif" font-size="13" text-anchor="middle" fill="#745c40">圖片待補 · Image placeholder</text></svg>')
suggested_filenames={5: ['second-temple.jpg', 'jewish-diaspora-map.jpg'], 6: ['sepphoris.jpg', 'nazareth.jpg', 'hebrew-bible.jpg', 'septuagint.jpg'], 7: ['greek-jewish-tombstone.jpg', 'menorah-tombstone.jpg', 'hebrew-tombstone.jpg'], 8: ['jerusalem-ad70.jpg', 'arch-of-titus.jpg'], 10: ['babylonian-talmud.jpg', 'greek-apocrypha.jpg'], 15: ['tarsus.jpg', 'apostle-paul.jpg']}
data={'id':'paul-two-diasporas','title':'為什麼保羅如此難以理解？','subtitle':'理解保羅所缺少的關鍵：他究竟是寫信給誰？','englishTitle':'Why Is Paul So Hard to Understand? The Missing Piece Is Who He Was Actually Writing To','speaker':'Tom Bradford','source':'Torah Class','sections':[{'id':str(i+1),'title':titles[i],'englishTitle':en_titles[i],'zh':zh[i].strip(),'en':en[i],'note':notes.get(i+1),'diagram':f'assets/diagram-{i+1}.svg' if i+1 in figures else None,'images':[{'src':f'assets/photo-{i+1}-{j}.svg','caption':x,'placeholder':True,'suggestedFilename':suggested_filenames[i+1][j]} for j,x in enumerate(photos.get(i+1,[]))]} for i in range(17)],'glossary':glossary,'comparison':[['主要語言','希臘語、拉丁語','希伯來語、亞蘭語'],['聖經譯本','七十士譯本','希伯來文、亞蘭文譯本'],['傳統傳遞','偏重書面記錄','偏重口耳相傳'],['拉比影響','相對較小','相對較大'],['宗教文獻','次經、偽經','拉比法律傳統'],['律法教育','講者認為較少受拉比體系約束','講者認為更受拉比律法影響'],['接受福音','講者認為較為開放','講者認為阻力較大']],'editorNote':'講者提出的歷史及神學觀點，並不一定代表學界的共同結論。值得另行查考：希臘化時期分期、君士坦丁與新約正典、保羅是否正式被任命為拉比、東西方語言及文獻傳承、塔木德的語言背景、宣教路線的確切原因，以及 νόμος 的多種用法。尤其可對照加拉太書 2:16、2:19、3:10–13、3:24–25。'}
for section in data['sections']:
    for image in section['images']:
        asset=p/'assets'/data['id']/image['suggestedFilename']
        if asset.is_file():
            image['src']=asset.relative_to(p).as_posix()
            image['placeholder']=False
(p/'data/paul-two-diasporas.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
(p/'data/catalog.json').write_text(json.dumps([{'id':data['id'],'title':data['title'],'englishTitle':data['englishTitle'],'speaker':data['speaker'],'file':'data/paul-two-diasporas.json'}],ensure_ascii=False,indent=2))
for size in (192,512):
    im=Image.new('RGB',(size,size),'#563b26'); d=ImageDraw.Draw(im); s=size/192
    d.rounded_rectangle((30*s,39*s,162*s,153*s),radius=10*s,fill='#f8edcf')
    d.line((96*s,47*s,96*s,145*s),fill='#9d754a',width=int(4*s))
    for y in (65,82,99,116):
        d.line((43*s,y*s,84*s,y*s), fill='#a78a66',width=int(3*s));d.line((108*s,y*s,149*s,y*s),fill='#a78a66',width=int(3*s))
    im.save(p/f'assets/icon-{size}.png')

# Restore the original ordered presentation after regenerating the initial data.
import runpy
runpy.run_path('fidelity.py')

runpy.run_path('translation_review.py')
