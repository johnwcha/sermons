import json
from pathlib import Path
p=Path('dist/data/paul-two-diasporas.json')
d=json.loads(p.read_text())
ranges=['00:03–05:31','05:31–08:23','08:28–12:25','12:27–14:08','14:12–18:54','18:57–21:39','21:42–25:19','25:19–26:47','26:48–28:07','28:10–29:26','29:26–30:43','30:43–32:07','32:10–33:03','33:06–34:03','34:07–35:50','35:53–37:26','37:29–38:29']
titles=['為什麼保羅的教導如此難以理解？','必須從第一世紀猶太人的背景理解保羅','保羅的拉比教育與法利賽人背景','為什麼保羅選擇向西方傳福音？','猶太人的兩大離散群體','語言差異如何影響猶太人的信仰文化？','語言障礙並不代表猶太人放棄自己的身分','拉比制度對東、西方猶太人的不同影響','拉比律法、米示拿與塔木德的形成','西方猶太人的宗教文獻：次經與偽經','口傳律法與書面傳統的差異','保羅為何選擇西方作為主要宣教地區？','西方的猶太宗教教育環境','那些試圖推翻保羅教導的猶太化派是誰？','保羅是一位兼具東、西方猶太背景的人','理解保羅的關鍵：「律法」究竟指的是什麼？','結論：必須從希伯來信仰和歷史背景理解聖經']
nums=list('一二三四五六七八九')+['十','十一','十二','十三','十四','十五','十六','十七']
def para(t):return {'type':'paragraph','text':t}
def li(*items):return {'type':'list','items':items}
def graph(title,rows,caption=None):return {'type':'diagram','title':title,'rows':rows,'caption':caption}
def node(title,detail='',tone='neutral'):return {'title':title,'detail':detail,'tone':tone}
def gallery(s,*indices,layout='grid',captions=None):return {'type':'gallery','imageIndices':indices,'layout':layout,'captions':captions}
def split(t,key): 
 a,b=t.split(key,1);return [para(a),para(key+b)]
def table(title,head,rows,caption=None):return {'type':'table','title':title,'head':head,'rows':rows,'caption':caption}
for n,s in enumerate(d['sections'],1):
 s['title']=titles[n-1];s['heading']=nums[n-1]+'、'+s['title'];s['timestamp']=ranges[n-1]
 a=s['zh'].split('\n\n');b=[para(x) for x in a]
 if n==1:
  b[7]={'type':'quote','text':a[7]}
  b[12:13]=[para('當然，我們今天不可能完全解決這個難題。'),para('不過，我想向大家介紹理解保羅這個謎題中一塊非常重要的拼圖，而這塊拼圖是近代的學術研究才逐漸揭示出來的。'),para('這不僅關乎保羅說了什麼，也關乎他在什麼地方說這些話。'),para('了解保羅把信息帶到哪些地方，再加上認識保羅究竟是一個怎樣的人，將有助於我們理解：'),li('他希望兩千年前的聽眾明白什麼。','他的教導在我們今天的時代究竟具有什麼意義。')]
 if n==2:
  b[5:6]=[para(a[5].split('按照講者的理解')[0]),para('按照講者的理解，這些人：'),li('在猶太家庭中長大；','生活在猶太文化之中；','參加猶太會堂的聚會；','具有猶太信仰的宗教背景和歷史。')]
  b.append(table('翻譯補註：Meal 的不同含義',['英文','中文含義'],[['Meal（現代常用語義）','一餐、飯食'],['Meal（穀物語義）','磨碎的穀物、穀粉'],['Meal offering','素祭、穀物祭'],['希伯來文：מִנְחָה（Minchah）','禮物、供物、素祭']],'利未記第2章所描述的是以細麵、油及乳香等材料獻上的供物，而不是用餐前的禱告。講者關於謝飯傳統起源的說法，以及英文聖經版本的用詞，則需要另外考證。'))
 if n==3:
  b[5]['text']=b[5]['text'].replace('這次經歷並沒有改變保羅原本的身分與背景。','**這次經歷並沒有改變保羅原本的身分與背景。**')
  b.append(graph('保羅的思想背景',[[node('猶太律法教育','迦瑪列門下'),node('法利賽人傳統','會堂與律法背景')],[node('大馬士革路上遇見復活的基督','使徒行傳第9章')],[node('以既有的猶太文化及思想背景理解、解釋和傳揚彌賽亞的福音','','green')]]))
 if n==4:
  b[0:1]=[para('當我們閱讀保羅的書信，以及福音信息如何傳入羅馬帝國的外邦人世界時，就會發現許多保羅曾經到訪的城市名稱。'),para('這些都是我們熟悉的地方，例如：'),li('以弗所（Ephesus）','雅典（Athens）','羅馬（Rome）','安提阿（Antioch）','腓立比（Philippi）','帖撒羅尼迦（Thessalonica）','弗呂家（Phrygia）','哥林多（Corinth）'),para('以及許多其他地方。')]
 if n==5:
  b[1:2]=[para(a[1].split('耶穌（Yeshua）')[0]),gallery(s,0),para('耶穌（Yeshua）'+a[1].split('耶穌（Yeshua）',1)[1])]
  idx=next(i for i,x in enumerate(b) if x.get('text','').startswith('猶太人分散'))
  b[idx:idx+1]=[para('猶太人分散居住在世界各地，而且大部分是自願遷移的，這種現象後來被稱為 **Diaspora（離散）**。'),para('但是，當我們進一步仔細研究時，就會發現這樣的分類過於簡單化。'),para('從歷史上來看，猶太人並不是只有一個普遍性的離散群體，而是有兩個截然不同的離散群體：'),li('東方離散群體（Eastern Diaspora）','西方離散群體（Western Diaspora）')]
  idx=next(i for i,x in enumerate(b) if x.get('text','').startswith('假設我們'))
  b[idx+1:idx+1]=[gallery(s,1),graph('東方與西方猶太離散群體',[[node('西方離散群體 · Western Diaspora','羅馬\n希臘\n小亞細亞\n埃及\n地中海沿岸','blue'),node('東方離散群體 · Eastern Diaspora','敘利亞部分地區\n美索不達米亞\n巴比倫\n波斯\n亞洲東部地區','amber')]],'按照講者所提出的地理分類作概念性說明，並非嚴格的古代政治疆界。')]
 if n==6:
  b[1]['text']=a[1].replace('拿撒勒，','拿撒勒（Nazareth），')
  b.insert(5,gallery(s,2,3,captions=['希伯來聖經（Tanakh） · 希伯來文原本','七十士譯本（LXX） · 希臘文聖經譯本']))
  b.insert(2,gallery(s,0,1,captions=['西坡里（Sepphoris） · 受希臘羅馬文化影響的加利利城市','拿撒勒（Nazareth） · 耶穌成長的加利利村鎮']))
 if n==7:
  b[5:6]=[para(a[5].split('這些希伯來文都是')[0]),para('這些希伯來文都是非常簡單的詞語，例如：'),li('Shalom（平安）','願平安臨到以色列'),gallery(s,0,1,2,layout='carousel')]
 if n==8:
  b[1:2]=[para(a[1].split('那個已經')[0]),gallery(s,0,1),para('那個已經'+a[1].split('那個已經',1)[1].replace('因為語言。','**因為語言。**'))]
 if n==9:
  b[0:1]=[para(a[0].split('例如米示拿')[0].rstrip('，。')+'，例如：'),li('米示拿（Mishnah）','後來的塔木德（Talmud）')]
  idx=next(i for i,x in enumerate(b) if x.get('text','').startswith('但是，今天'))
  b[idx:idx+1]=[para(a[1].split('這個情況本身')[0]),graph('猶太律法傳統的發展',[[node('妥拉（Torah）','תּוֹרָה\n摩西五經、神所賜的教導')],[node('口傳律法與拉比傳統','對律法的解釋、討論與實踐規範')],[node('米示拿（Mishnah）','מִשְׁנָה\n約公元200年編纂'),node('革馬拉（Gemara）','גְּמָרָא\n對米示拿的討論與詮釋')],[node('塔木德（Talmud）','תַּלְמוּד\n米示拿與革馬拉的結合')]],'哈拉卡是猶太宗教法律及實踐規範的整體概念，不是單指其中一部文獻。'),para('這個情況本身'+a[1].split('這個情況本身',1)[1])]
 if n==10:
  b[0:1]=[para('然而，在西方，當地的猶太領袖發展出了他們自己新的猶太宗教文獻。'),para('這些文獻被稱為：'),li('次經（Apocrypha）','偽經（Pseudepigrapha）'),para('你們猜猜看，這些文獻自然是用什麼語言書寫的？'),para('希臘語，也就是西方所使用的語言。'),para('因此，它們完全被東方離散群體中的拉比們所拒絕。')]
  b.insert(7,gallery(s,0,1,captions=['東方猶太宗教文獻 · 拉比律法、口傳律法、米示拿、塔木德','西方猶太宗教文獻 · 七十士譯本、次經、偽經']))
 if n==11:b.append(table('講者對兩大離散群體的比較',['比較項目','西方離散','東方離散'],d['comparison']))
 if n==12:b.append(graph('保羅西向宣教的原因——講者的論證',[[node(x,'','green' if i==4 else 'neutral')] for i,x in enumerate(['西方猶太人普遍使用希臘語','傳統拉比教育較難深入西方社區','保羅熟悉希臘語及猶太宗教傳統','保羅受到西方猶太會堂的歡迎','福音得以在西方猶太社區及外邦人中廣泛傳播'])]))
 if n==14:b[-1]['text']=a[-1].replace('希臘語。','**希臘語。**',1)
 if n==15:
  b.insert(1,gallery(s,0))
  b.append(graph('保羅所具有的雙重文化背景',[[node('西方離散背景','出生於大數\n熟悉希臘語\n熟悉希臘文化\n能與外邦人交流','blue'),node('聖地與東方傳統背景','迦瑪列門下\n法利賽人\n熟悉希伯來語\n熟悉猶太律法傳統','amber')],[node('使徒保羅','一位同時熟悉希臘文化及猶太律法傳統，能夠跨越不同文化背景傳講福音的人。')]]))
  b.append(gallery(s,1))
 if n==16:b.append(graph('Law：保羅所說的「律法」',[[node('νόμος（Nomos）','希臘文：律法')],[node('摩西律法 · Torah','神透過摩西所賜下的教導及誡命。','green'),node('拉比律法 · Rabbinic Law','拉比對律法的解釋、傳統與實踐規範。','amber')],[node('按照講者的理解，必須根據經文的上下文和聽眾背景，判斷保羅所指的是哪一種律法。')]],'這是本篇講道的主要詮釋框架，並非希臘文 νόμος 在保羅書信中所有用法的完整分類。'))
 if n==17:b[1]['text']=a[1].replace('。因為','。**\n\n因為',1);b[1]['text']='**'+b[1]['text'];b[4]['text']='*（講道結束）*'
 for j,x in enumerate(b):x['id']=f'{n}-{j+1}'
 s['blocks']=b
d['editorNote']='以上已翻譯至原講道最後一段，並將零碎的口語逐字稿整合為通順的中文段落。章節標題、圖片、圖解和整理表格是為方便中文讀者研讀而另外加入的。'
d['editorNoteItems']=['希臘化時期的歷史分期。','君士坦丁時代與新約聖經正典形成的關係。','保羅是否曾經正式被任命為拉比。','東、西方離散群體的語言使用及宗教文獻傳承是否真的如此分明。','塔木德及其他猶太宗教文獻的希伯來文、亞蘭文和希臘文背景。','保羅選擇宣教路線的確切原因。','保羅書信中的 νόμος（律法）能否依照講者提出的摩西律法與拉比律法分類。']
d['editorNoteEnd']='尤其最後一項，與我們之前研讀《加拉太書》時所討論的律法問題有密切關係，例如《加拉太書》2:16、2:19、3:10–13及3:24–25。值得逐節對照希臘文原文、第一世紀猶太歷史背景及保羅的整體論證，進一步檢驗講者的解釋。'
p.write_text(json.dumps(d,ensure_ascii=False,indent=2))
