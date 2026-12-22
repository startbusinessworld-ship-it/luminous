import os,shutil,subprocess,json
L1='/mnt/project-files/stories-authentiques/lot1/';L2='/mnt/project-files/stories-authentiques/lot2/'
OLD='/home/user/luminous/highlights/png/';NEW='/home/user/luminous/highlights2/png/'
B=[("1_start","Start here","cover_start",[L1+'J1_1_R01_office-door.mp4',NEW+'team_lina.png',NEW+'team_ailoun.png',L2+'J6_2_R10_thats-us.mp4',OLD+'start_03.png',OLD+'start_05.png']),
("2_hongkong","Hong Kong","cover_start_hk",[OLD+'hongkong_01.png',L1+'J1_2_R17_hong-kong.jpg',L2+'J1_5_R08_ask-anything.mp4',L1+'J2_2_R24_certificate.jpg',OLD+'hongkong_02.png',OLD+'hongkong_06.png']),
("3_china","China","cover_china_flag",[L1+'J5_2_R25_office-sign.jpg',L2+'J2_4_R09_hello.mp4',L1+'J4_4_R07_wall-talk-2.mp4',L1+'J4_2_R21_visitors-sign.jpg',OLD+'china_03.png',OLD+'china_04.png']),
("4_kit","Your kit","cover_kit",[L2+'J1_1_R01_kit-unboxing.mp4',L2+'J2_1_R05_open-box.mp4',L1+'J2_3_R09_statutory-book.mp4',L1+'J2_4_R10_company-chop.mp4',L2+'J2_2_R02_certificates.mp4',L2+'J5_2_P04_kit-presented.jpg',OLD+'kit_02.png',OLD+'kit_04.png']),
("5_banking","Banking","cover_banking",[L1+'J5_6_R18_hsbc.jpg',L2+'J3_1_R06_checking.mp4',L1+'J6_3_R16_green-folder.mp4',L2+'J5_4_R07_approved.mp4',OLD+'banking_03.png',OLD+'banking_04.png']),
("6_office","Office","cover_office",[L1+'J3_1_R02_lounge.mp4',L1+'J3_2_R23_calligraphy.jpg',L2+'J1_6_P05_team-work.jpg',L2+'J2_6_P01_staff-typing.jpg',L1+'J6_2_R26_two-staff.jpg',L1+'J2_6_R14_here-to-help.mp4',OLD+'office_04.png']),
("7_reviews","Reviews","cover_reviews",[NEW+'rev_0_intro.png',NEW+'rev_1_berrajah.png',NEW+'rev_2_clem.png',NEW+'rev_3_anthony.png',NEW+'rev_4_mohamed.png',L1+'J4_1_R08_client-visit.mp4',L2+'J4_2_P06_visitors-wall.jpg',NEW+'rev_9_more.png']),
("8_faq","FAQ","cover_faq",[L1+'J4_5_R13_ask-us.mp4',OLD+'faq_01.png',OLD+'faq_02.png',OLD+'faq_03.png',OLD+'faq_04.png',OLD+'faq_05.png'])]
D='/mnt/project-files/instagram-profile/bulles-v2/'
from PIL import Image,ImageDraw,ImageFont
F=lambda s:ImageFont.truetype('/home/user/luminous/fonts/'+[f for f in os.listdir('/home/user/luminous/fonts') if f.endswith('.ttf')][0],s) if any(f.endswith('.ttf') for f in os.listdir('/home/user/luminous/fonts')) else ImageFont.load_default(s)
tw,th=180,320;cols=8
board=Image.new('RGB',(40+230+cols*(tw+12),40+len(B)*(th+70)),'#F4F5F7');d=ImageDraw.Draw(board)
man={}
for r,(k,name,cov,items) in enumerate(B):
    os.makedirs(D+k,exist_ok=True);y=40+r*(th+70)
    _c=Image.open(OLD+cov+'.png').convert('RGB'); c=(_c if _c.size[1]==1080 else _c.crop((110,530,970,1390))).resize((180,180))
    m=Image.new('L',(180,180),0);ImageDraw.Draw(m).ellipse((0,0,179,179),fill=255);board.paste(c,(40,y+40),m)
    d.text((40,y+235),name,fill='#0C1425',font=F(30));d.text((40,y+275),f"{len(items)} stories",fill='#6B7280',font=F(22))
    man[k]=[]
    for i,f in enumerate(items):
        ext=os.path.splitext(f)[1];dst=f"{D}{k}/{i+1:02d}_{os.path.basename(f).split('.')[0]}{'.jpg' if ext=='.png' else ext}"
        if ext=='.png': Image.open(f).convert('RGB').save(dst,quality=92)
        else: shutil.copy(f,dst)
        man[k].append(os.path.basename(dst))
        if ext=='.mp4':
            subprocess.run(['ffmpeg','-loglevel','error','-y','-ss','1.5','-i',f,'-frames:v','1','/tmp/hl2/t.jpg']);im=Image.open('/tmp/hl2/t.jpg')
        else: im=Image.open(f)
        im=im.convert('RGB').resize((tw,th));x=270+i*(tw+12);board.paste(im,(x,y))
        if ext=='.mp4':
            dd=ImageDraw.Draw(board);dd.ellipse((x+tw-50,y+10,x+tw-10,y+50),fill='#D91E43');dd.polygon([(x+tw-36,y+20),(x+tw-36,y+40),(x+tw-20,y+30)],fill='white')
        d.text((x,y+th+6),f"{i+1}",fill='#6B7280',font=F(20))
board.save('/mnt/project-files/instagram-profile/apercu-bulles-v2.jpg',quality=88)
json.dump(man,open(D+'ordre.json','w'),indent=1);print(board.size)
