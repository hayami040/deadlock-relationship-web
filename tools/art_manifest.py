"""筛出要下载的官方素材，写 research/art_manifest.json。用 python3 -I 跑。"""
import json, re, os, glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
FILES = {x[0]: x for x in json.load(open('research/raw/wiki_files.json'))}
LOW = {k.lower(): k for k in FILES}
def find(name):
    n = name.strip().replace(' ', '_')
    return n if n in FILES else LOW.get(n.lower())

# code -> (Gallery 页名, 简中字标文件前缀, 渲染图前缀)
H = {'inferno':'Infernus','gigawatt':'Seven','hornet':'Vindicta','ghost':'Lady_Geist','atlas':'Abrams','wraith':'Wraith',
 'forge':'McGinnis','chrono':'Paradox','dynamo':'Dynamo','kelvin':'Kelvin','haze':'Haze','astro':'Holliday','bebop':'Bebop',
 'nano':'Calico','orion':'Grey_Talon','krill':'Mo_&_Krill','shiv':'Shiv','tengu':'Ivy','warden':'Warden','yamato':'Yamato',
 'lash':'Lash','viscous':'Viscous','synth':'Pocket','mirage':'Mirage','viper':'Vyper','magician':'Sinclair','vampirebat':'Mina',
 'drifter':'Drifter','priest':'Venator','frank':'Victor','bookworm':'Paige','doorman':'The_Doorman','punkgoat':'Billy',
 'necro':'Graves','fencer':'Apollo','deadpack':'Deadman_Danny','familiar':'Rem','werewolf':'Silver','unicorn':'Celeste',
 'ratking':'Rat_King','chessmaster':'Solomon','artist':'Violet','nurse':'Nurse_Harrow','baba':'Baba'}
ZH = {'doorman':'Doorman','ratking':'Rat_King','krill':'Mo_krill','orion':'Grey_talon','forge':'Mcginnis','ghost':'Lady_geist',
 'werewolf':'Werewolf','unicorn':'Unicorn','familiar':'Familiar','necro':'Necro','fencer':'Fencer','deadpack':'Deadpack',
 'priest':'Priest','nurse':'Nurse','magician':'Sinclair','chessmaster':'Solomon'}
# 这两位的 Gallery 页没有可解析的技能小节，按英雄页写死
ABIL = {'inferno':['Napalm.png','Flame_Dash.png','Afterburn.png','Concussive_Combustion.png'],
 'nurse':['Leech_Therapy.png','Wretched_Vapors.png','Healing_Needles.png','Lurking_Terrors.png']}

M, miss = [], []
def add(dest, name, note, verified=True):
    n = find(name)
    if not n:
        miss.append((dest, name)); return False
    f = FILES[n]; ext = n.rsplit('.',1)[1].lower().replace('jpeg','jpg')
    if n.endswith('.png.png'): ext = 'png'
    M.append(dict(dest=f'{dest}.{ext}', name=n, url=f[1], bytes=f[2], w=f[3], h=f[4], note=note, verified=verified))
    return True

def gallery(page):
    p = f'research/raw/wiki/{page}__Gallery.wiki'
    return open(p, encoding='utf-8').read() if os.path.exists(p) else ''

abil = {}
for code, page in H.items():
    add(f'hero-art/name_zh/{code}', f'{ZH.get(code, page)}_schinese.svg', f'{page.replace("_"," ")} 官方简体中文字标')
    add(f'hero-art/render/{code}', f'{page}_Render.png', f'{page.replace("_"," ")} 游戏内全身渲染图')
    g = gallery(page)
    m = re.search(r'===\s*Abilities\s*===\s*<gallery>(.*?)</gallery>', g, re.S)
    lines = [l for l in (m.group(1).split('\n') if m else []) if l.startswith('File:')]
    ab = [(l[5:].split('|')[0].strip(), l.split('|',1)[1] if '|' in l else '') for l in lines]
    ab = [(f,c) for f,c in ab if not re.search(r'replaces|in place|icon used|minimap', c, re.I)]
    if code in ABIL: ab = [(f,'') for f in ABIL[code]]
    if len(ab) != 4 and code != 'werewolf': print('ABILITY', code, len(ab), [a[0] for a in ab])
    abil[code] = []
    for i,(f,c) in enumerate(ab[:4], 1):
        n = find(f)
        en = os.path.splitext(f)[0].replace('_',' ')
        if add(f'hero-art/ability/{code}_{i}', f, f'{page.replace("_"," ")} 技能{i} 图标：{en}'):
            abil[code].append(dict(file=os.path.basename(M[-1]['dest']), en=en))
    # 宣传画：按优先级，第一张用 <code>，其余加后缀
    nm = page.replace('_',' ')
    cands = []
    for l in g.split('\n'):
        if not l.startswith('File:') or '|' not in l: continue
        f, c = l[5:].split('|',1)
        if re.search(r'unofficial|fan |reference|damaged|leak|meme|sticker|shadow', f+' '+c, re.I): continue
        if re.search(r'splash art|vote box', c+' '+f, re.I): cands.append((0,'votescreen',f,'投票界面立绘'))
        elif re.search(r'TitlePage', f): cands.append((1,'title',f,'上线宣传页大图'))
        elif re.search(r'thank|x.èxie', c+' '+f, re.I): cands.append((4,'thanks',f,'投票感谢海报'))
        elif re.search(r'VoterPoster', f): cands.append((3,'voteposter',f,'投票海报/喷漆'))
        elif re.search(r'^vote .*sm png', f, re.I): cands.append((3,'voteposter',f,'投票海报'))
        elif re.search(r'poster depicting', c, re.I): cands.append((2,'poster',f,'游戏内街头海报'))
    for extra,kind,lab in [(f'{page}_Release.png','release','上线公告图'),(f'{page}_Thank_You_Voting_Poster.png','thanks','投票感谢海报')]:
        n = find(extra)
        if n and not any(find(c[2])==n for c in cands): cands.append((2 if kind=='release' else 4,kind,n,lab))
    seen=set(); cands.sort(key=lambda c:c[0]); used=[]
    for pr,kind,f,lab in cands:
        n=find(f)
        if not n or n in seen: continue
        seen.add(n)
        d = code if not used else f'{code}_{kind}'
        while d in used: d += '2'
        if add(f'hero-art/splash/{d}', n, f'{nm} {lab}'): used.append(d)
add('hero-art/splash/_group_four_heroes','Four_heroes_update.jpg','2025 年 1 月更新四英雄合图')
add('hero-art/splash/_group_city_never_sleeps','DeadlockHeroes_City_Never_Sleeps.png','City Never Sleeps 更新英雄群像')
add('hero-art/splash/_group_title_thanksgiving','Thanksgiving_2026_Title_Screen.png','2026 感恩节标题画面')
add('hero-art/splash/_group_title_screen','Title_screen.png','标题画面')

def group(folder, rows, verified=True):
    for dest, name, note in rows: add(f'{folder}/{dest}', name, note, verified)

group('npc-art', [
 ('shelly_visual','Shelly_Fisher_Visual.png','雪莉·费舍尔，视觉小说立绘'),
 ('oathkeeper_visual','Oathkeeper.png','守誓者，视觉小说立绘'),
 ('oathkeeper_menu','Oathkeeper_menu.png','守誓者视觉小说菜单画面'),
 ('maximilian_portrait','Maximilian_Fairfax_jpg.png','马克西米利安·菲尔法克斯立绘'),
 ('maximilian_oathkeeper','Maximilian_Oathkeeper.png','马克西米利安与守誓者场景'),
 ('johann_jr_visual','Geist_VN_-_Johann_Jr.png','约翰·盖斯特医生，视觉小说立绘'),
 ('johann_sacrifice','Geist_VN_Johann_sacrifice.png','视觉小说场景：盖斯特夫人献祭 Johann Jr.（分支 G）'),
 ('geist_tombstone','Geist_Tombstone.png','盖斯特墓碑场景'),
 ('geist_vn_cover','Geist_VN_cover.png','《The Binding of Oathkeeper》封面'),
 ('geist_vn_fairfax_deal','Geist_VN_Fairfax_deal.png','视觉小说场景：与菲尔法克斯交易'),
 ('geist_vn_shelly_ward','Geist_VN_Shelly_broken_ward.png','视觉小说场景：雪莉与破损结界'),
 ('hank_visual','Hank_Visual.png','汉克，视觉小说立绘'),
 ('ronnie_hideout','Rabies_ronnie.png','狂犬罗尼（藏身处）'),
 ('dion_nashala_model','Nashala.png','那沙拉·迪昂模型（wiki 标注未使用）'),
 ('cadence_icon','Cadence.png','卡登丝图标（未上线）'),
 ('cadence_model','Cadence_temp_model.png','卡登丝临时占位模型（不是本人外观）'),
 ('urn_icon','Soul_Urn.png','灵瓮图标'),
 ('urn_render','Soul_Urn_Render.png','灵瓮渲染图'),
 ('urn_favored','Soul_Urn_favored.png','灵瓮（favored 状态）'),
 ('broker_icon','The_Broker.png','经纪商图标'),
 ('broker_name','Broker_name.png','经纪商英文字标'),
 ('broker_name_zh','Broker_schinese.png','经纪商简中字标（带圣诞帽的节日版）'),
 ('broker_logo','Logo_broker.png','经纪商标志（带圣诞帽的节日版）'),
 ('broker_shop','Broker_shop_chinatown.jpg','经纪商唐人街铺面'),
 ('broker_minimap','Minimap_icon_broker.svg','经纪商小地图图标'),
 ('broker_ring','Ring_background_broker.png','雪花形界面底图（冬季活动用）'),
 ('dealer_icon','Curiosity_Dealer.png','奇物商人小图标（与 map/icon_shop_minimap 同款图形）'),
 ('dealer_shop','The_Curiosity_Shop_in-game.png','奇物商店（游戏内）'),
 ('dealer_hideout','Hideout_curiosity_shop.png','藏身处里的奇物商店'),
])
for who, p, zh in [('hidden_king','Hidden_King','隐王'),('archmother','Archmother','源祖')]:
    art = 'Hidden_king_art.png' if who=='hidden_king' else 'Archmother_art.png'
    group('npc-art', [(f'{who}_{d}', n, f'{zh}{t}') for d,n,t in [
     ('model',f'{p}_model.png','模型图'),('art',art,'美术图'),('icon',f'{p}.png','图标'),('team',f'{p}_team.png','阵营徽记'),
     ('alt_icon',f'{p}_alt_icon.png','备用图标'),('name',f'{p}_name.png','英文字标'),('name_zh',f'{p}_schinese.png','简中字标'),
     ('weak',f'{p}_weak.png','虚弱形态'),('shrine',f'{p}_shrine.png','神龛')]])
group('npc-art', [('patron_hidden_king_hand','Amber_Hand_Patron.png','旧版琥珀之手守护神'),
 ('patron_archmother_flame','Sapphire_Flame_Patron.png','蓝焰守护神（旧版）'),
 ('patron_broken_crown','The_broken_crown.png','破碎王冠（The broken crown）'),
 ('patron_guided_hand','The_guided_hand.png','指引之手（The guided hand）'),
 ('patron_icon','Patron.png','守护神图标')])

group('org-art', [
 ('osic_door','Osic.png','藏身处未完工地图里的 OSIC 门（门上刻 O.S.I.C RESTRICTED AREA；不是徽标）'),
 ('osic_letter','OSIC_letter.png','OSIC 信函'),
 ('fairfax_wordmark','Fairfax.png','菲尔法克斯字标'),
 ('fairfax_logo_alt','Fairfax_logo.png','菲尔法克斯另一款标志'),
 ('fairfax_crates','Fairfax_crates.png','菲尔法克斯货箱'),
 ('fairfax_books','Fairfax_books.png','Fairfax Books 出版物'),
 ('fairfax_curtains','Fairfax_curtains.png','FF 字样橱窗帘'),
 ('fairfax_train','Fairfax_train.png','菲尔法克斯玩具火车'),
 ('fairfax_factories','OldFairfaxFactories_yellow.jpeg','菲尔法克斯旧工厂'),
 ('porky_smokey_sign','Porky_Smokey_sign.png','Porky Smokey 招牌（菲尔法克斯旗下品牌页收录）'),
 ('ratannia_flag','Ratannia_flag.png','拉塔尼亚旗帜'),
 ('ratannia_flag_torn','Ratannia_flag_torn.png','拉塔尼亚破损旗帜'),
 ('ratannia_rule_icon','Rule,_Ratannia!.png','鼠王技能 Rule, Ratannia! 图标'),
 ('tunnel_system_map','Deadlockvtunnelsystemlayered.png','地道系统分层图'),
 ('subway_tunnel','Subway_tunnel.png','地铁隧道'),
 ('oracle_logo','NYO_Logo.png','《纽约神谕报》楼体招牌特写'),
 ('oracle_building','New_York_Oracle_Building.png','《纽约神谕报》大楼'),
 ('oracle_billboard','New_york_Oracle_billboard.png','《纽约神谕报》旧广告牌'),
 ('oracle_archmother_billboard','NYO_Archmother_Billboard.png','《纽约神谕报》广告（源祖路）'),
 ('oracle_sign_texture','NYO_Sign_Texture_01.png','NYO 广告牌贴图'),
 ('oracle_newspaper_text','NYO_Newspaper_Texture_01.png','NYO 报纸文字贴图'),
 ('oracle_newspaper_photos','NYO_Newspaper_Texture_02.png','NYO 报纸照片贴图'),
 ('oracle_variety','NYO_Variety_Textures.png','NYO 报纸贴图与旧标志'),
 ('baroness_broadway','Baroness_Broadway.png','巴隆妮斯酒店外景'),
 ('baroness_poster','Baroness_poster.png','巴隆妮斯酒店海报'),
 ('baroness_interior','Baroness_Hotel_Guest_Interior.png','巴隆妮斯酒店内部'),
 ('jezebels_vn','Jezebels_vn.png','耶洗别台球厅（视觉小说背景）'),
 ('jezebels_bar','Jezebels_-_bar-min.png','耶洗别吧台'),
 ('jezebels_billiards','Jezebels_-_biliards-min.png','耶洗别台球桌'),
 ('jezebels_backroom','Jezebels_-_backroom.png','耶洗别后屋'),
 ('blackmore_crest','Blackmore_Crest.png','布莱克莫学院纹章'),
 ('umbria_university','UmbriaUniversity_green.jpeg','昂布里亚大学'),
 ('paradox_portrait','Paradox_portrait.png','悖论肖像（悖论组织页配图）'),
 ('poster_jazz_1927','Jazz_poster_1927.png','1927 爵士海报'),
 ('poster_call_of_industry','Call_of_industry_poster.jpg','Call of Industry 海报'),
 ('poster_ethereal_strings','Ethereal_strings_poster.jpg','Ethereal Strings 海报'),
 ('poster_somnex','Somnex_poster.jpg','Somnex 海报'),
 ('poster_spirattra','Spirattra_poster.jpg','Spirattra 海报'),
 ('poster_item_atlas','Item_posters.png','道具海报合集'),
 ('poster_basic_magazine','Basic_Magazine_Poster.png','弹匣道具海报'),
 ('poster_tesla_bullets','Tesla_Bullets_Poster.png','特斯拉子弹海报'),
 ('centipede_sign','Centipede_sign.png','蜈蚣招牌'),
 ('signs_1','Signs_1.png','街头招牌贴图 1'),('signs_2','Signs_2.png','街头招牌贴图 2'),('signs_3','Signs_3.png','招牌与报纸贴图 3'),
 ('signs_4','Signs_4.png','街头招牌贴图 4'),('signs_5','Signs_5.png','百老汇路招牌贴图 5'),('signs_6','Signs_6.png','工业招牌贴图 6'),
 ('signs_7','Signs_7.png','街头招牌贴图 7'),('signs_8','Signs_8.png','街头招牌贴图 8'),
 ('signs_store_unused','Store_signs.png','未使用的店铺招牌'),
 ('billboards_broadway','Billboards_Broadway.png','百老汇广告牌'),
 ('billboards_green_lane','Billboards_green_lane.png','旧版广告牌'),
 ('city_concept_signs','City_concept_art.png','城市招牌概念图'),
])
group('org-art', [('walter_fairfax_statue','Walter_fairfax.PNG','Walter Fairfax 雕像（Fairfax Industries 页图注）')])

group('map', [
 ('cursed_apple_map_colored','Map_colored.png','地图分区着色俯视图'),
 ('cursed_apple_map_buildings','Map_buildings.png','地图建筑俯视图'),
 ('minimap_current','Map.png','小地图'),
 ('minimap_4lane','4_lane_map.png','四路小地图 dl_streets'),
 ('map_with_tunnels','Map_With_Tunnles.png','带地道的地图'),
 ('map_shops','Shops_map.png','商店位置地图（wiki 标注版）'),
 ('map_old_deadlock','Deadlock_Map.jpg','旧版地图'),
 ('maelstrom','Maelstrom.png','异度涡旋'),
 ('maelstrom_cursed_apple','Maelstrom_Cursed_Apple.png','异度涡旋笼罩下的纽约'),
 ('logo_deadlock','Deadlock_Logo.png','Deadlock 标志字'),
 ('logo_icon','Deadlock_logo_icon_new.png','Deadlock 圆形图标'),
 ('patron_crest','Patron_playtest_crest.png','守护神纹章（测试版）'),
 ('patrons_pair','Patrons.png','两位守护神'),
 ('patrons_icon_split','Patrons_Icon_Split.png','守护神双色图标'),
 ('patron_vn_art','Patron_VisualNovel_Art.png','视觉小说里的守护神画'),
 ('sun_crest','QuantumSunCrest.png','奇能技能落点的太阳纹章'),
 ('unstoppable_symbol','Unstoppable_Symbol.png','不可阻挡符号'),
 ('alchemy_symbols','Drifter_alchemy_symbols.png','炼金符号'),
 ('sacrifice_machine',"Sinner's_Sacrifice_machine.png",'罪人献祭机'),
 ('book_icon','Icon_book.png','书本图标'),
 ('sevens_skull',"Seven's_skull.png",'柒的头骨图形'),
 ('icon_shop_minimap','MinimapShopIcon.png','商店小地图图标'),
 ('title_screen_hideout','Hideout_main.png','藏身处全景'),
 ('old_map_eclipse','Old_map_eclipse.jpg','旧版日蚀天空'),
 ('menu_background_old','DeadlockWikiBG.png','旧主菜单画面'),
 ('team2_bg','Team2_bg_psd.png','未使用的源祖界面背景'),
 ('paper_tile','Paper_tile_1k_psd.png','纸张纹理'),
 ('paper_tile_dark','Paper_tile_1k_02_dark_psd.png','深色纸张纹理'),
 ('card_wear','Card_PaperWear_1.png','卡牌纸张磨损纹'),
 ('card_texture','Card_PaperTexture_1.png','卡牌纸纹'),
 ('card_border','Card_border.png','卡牌边框'),
 ('note_backer','Note_backer_straight.png','便笺底板'),
 ('backer_spirit','Tooltip_backer_spirit_psd.webp','灵能提示框纹样'),
 ('backer_weapon','Tooltip_backer_weapon_psd.webp','武器提示框纹样'),
 ('backer_vitality','Tooltip_backer_vitality_psd.webp','活力提示框纹样'),
 ('backer_spirit_corrupted','Tooltip_backer_spirit_corrupted.png','腐化提示框纹样'),
 ('shop_nav_backer','Shop_catalog_filters_shop_catalog_backer_nav_page_psd.png','商店目录页底纹'),
]
 + [(f'chalk_doodle_{i:02d}', f'Chalk_doodle_{i:02d}.webp', f'藏身处粉笔涂鸦 {i:02d}') for i in range(1,16)]
 + [(f'rank_{r.lower()}', f'Rank_{r}_Badge.png', f'段位徽章 {r}（装饰纹章）') for r in ['Initiate','Seeker','Alchemist','Arcanist','Ritualist','Emissary','Archon','Oracle','Phantom','Ascendant','Eternus']])

# 立绘与通用图标补充
for code,f,nm in [('atlas','Abrams_visual_novel.png','Abrams'),('bebop','Bebop_visual_novel.png','Bebop'),('dynamo','Dynamo_VN.png','Dynamo'),
    ('inferno','Infernus_VN.png','Infernus'),('forge','McGinnis_VN.png','McGinnis'),('ghost','Geist_VN_art.png','Lady Geist')]:
    add(f'hero-art/splash/{code}_vn', f, f'{nm} 视觉小说立绘')
group('map', [('icon_spirit','Spirit_Icon.png','灵能图标'),('icon_vitality','Vitality_Icon.png','活力图标'),
 ('frame_ability_active','Active_ability_frame.png','主动技能框'),('frame_ability_passive','Passive_ability_frame.png','被动技能框'),
 ('tier_corner_cap','Tier_corner_cap.svg','角标装饰'),('camp_easy','MapEasyCampIcon.png','小型营地图标'),
 ('camp_medium','MapMediumCampIcon.png','中型营地图标'),('camp_hard','MapHardCampIcon.png','大型营地图标')])
# wiki 编辑者加了标注或叠层的图，不算纯官方素材
for m in M:
    if m['name'] in ('Map_buildings.png','Shops_map.png','Deadlockvtunnelsystemlayered.png'):
        m['verified'] = False; m['note'] += '（wiki 编辑者制作/标注，底图来自游戏）'
    if m['name'] in ('Drifter_alchemy_symbols.png','Patron_playtest_crest.png','QuantumSunCrest.png'):
        m['note'] += '（实为模型/游戏截图，不能直接当纹样）'
for m in M:
    if m['name']=='Map_With_Tunnles.png': m['verified']=False; m['note']+='（无页面图注，来历不明）'
    if m['name']=='DeadlockHeroes_City_Never_Sleeps.png': m['note']+='（按文件名认定，无页面图注）'
json.dump(M, open('research/art_manifest.json','w'), ensure_ascii=False, indent=1)
json.dump(abil, open('research/art_abilities.json','w'), ensure_ascii=False, indent=1)
print('total', len(M), 'MB', sum(m['bytes'] for m in M)//2**20)
for x in miss: print('MISS', x)
d=[m['dest'] for m in M]; print('dup', {x for x in d if d.count(x)>1})
