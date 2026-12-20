"""Desktop reading rails (round 3): left = journey by act, right = place/map/people. Writes src/_inc/rail-*.html."""
import os
INC = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/src/_inc'
ACTS = [('I', 'Môi-se được gọi', 1, 7), ('II', 'Mười tai vạ', 8, 17), ('III', 'Ra khỏi Ai Cập', 18, 22),
        ('IV', 'Đồng vắng', 23, 26), ('V', 'Núi Si-na-i', 27, 32), ('VI', 'Đền Tạm', 33, 34)]
EV = {18: ('Lễ Vượt Qua và ra đi', 'Xuất 12:1–42'), 19: ('Biệt riêng con đầu lòng', 'Xuất 12:43 – 13:16'),
      20: ('Trụ mây, trụ lửa', 'Xuất 13:17–22'), 21: ('Vượt Biển Đỏ', 'Xuất 14:1–31'), 22: ('Bài ca của Môi-se', 'Xuất 15:1–21')}
LW, RW = 232, 320

def left(cur):
    rows = []
    for n, t, a, b in ACTS:
        here = a <= cur <= b; past = b < cur
        mark = (f'<i style="width: 10px; height: 10px; transform: rotate(45deg); background: {"var(--tek)" if past or here else "var(--paper)"}; box-shadow: 0 0 0 1.5px {"var(--tek)" if past or here else "var(--rule2)"}"></i>')
        tail = ('<span style="color: var(--tek); display: flex">[[i:check:16]]</span>' if past else
                f'<span class="small num">{b - a + 1}</span>' if not here else '')
        rows.append(f'<a href="MoSach.dc.html" class="tr{" act" if here else ""}"><span class="g">{mark}</span><span style="flex: 1; min-width: 0"><b class="rn">{n}</b>{t}</span>{tail}</a>')
        if here:
            for e in range(a, b + 1):
                title, ref = EV[e]
                st = 'cur' if e == cur else 'done' if e < cur else ''
                dot = ('<span class="pin here" style="position: static; transform: none; width: 26px; height: 26px; font-size: 11.5px; box-shadow: 0 0 0 4px color-mix(in srgb, var(--fire-fill) 24%, transparent)">' + str(e) + '</span>' if e == cur else
                       f'<i style="width: 7px; height: 7px; border-radius: 9px; background: {"var(--tek)" if e < cur else "var(--paper)"}; box-shadow: 0 0 0 1.5px {"var(--tek)" if e < cur else "var(--rule2)"}"></i>')
                num = '' if e == cur else f'<span class="n">{e}</span>'
                rows.append(f'<a href="#" class="te {st}"><span class="g">{dot}</span>{num}<span style="flex: 1; min-width: 0"><b>{title}</b><span class="s">{ref}</span></span></a>')
    return (f'<aside class="rail" style="width: {LW}px; border-right: 1px solid var(--rule)">'
            f'<div style="display: flex; align-items: center; justify-content: space-between; height: 52px; padding: 0 8px 0 18px"><p class="kick mute">Hành trình</p><span class="small num">{cur} / 34</span></div>'
            f'<nav class="thr" aria-label="Hành trình Xuất Ê-díp-tô Ký">{"".join(rows)}</nav>'
            f'<span style="flex: 1"></span><a href="MoSach.dc.html" class="tr" style="border-top: 1px solid var(--rule); color: var(--tek); font: 600 13.5px/1 var(--ui); padding-left: 18px">[[i:list:18]]Mục lục 34 sự kiện</a></aside>')

def right(cur, mapimg, leg, place_note, people, prev, nxt, ptl, ptr, pc):
    ppl = ''.join(f'<a href="Nguoi.dc.html" class="per"><i>{p[0]}</i>{p}</a>' for p in people)
    (ex, ey), (cx, cy) = ptl, ptr
    start = f'<span class="dotp" style="left: {ex}px; top: {ey}px"></span>' if ex is not None else ''
    return f'''<aside class="rail" style="width: {RW}px; border-left: 1px solid var(--rule); padding: 18px 22px 0">
<div style="display: flex; justify-content: space-between; align-items: baseline"><p class="kick">Hồi III · Ra khỏi Ai Cập</p><p class="meta num">{cur} / 34</p></div>
<a href="HaiDo.dc.html" class="map" style="display: block; height: 162px; margin-top: 12px" aria-label="Mở tờ hải đồ">
<img src="{mapimg}" alt="" style="width: 1200px; left: -298px; top: -274px">{start}<span class="pin here" style="left: {cx}px; top: {cy}px">{pc}</span>
<span style="position: absolute; right: 8px; top: 8px; display: flex; align-items: center; gap: 6px; padding: 5px 9px; border-radius: 3px; background: var(--paper); box-shadow: 0 0 0 1px var(--rule2); font: 600 12.5px/1 var(--ui); color: var(--tek)">[[i:expand:14]]Tờ hải đồ</span>
</a>
<p class="small" style="margin-top: 8px">{leg}</p>
<p class="kick" style="margin-top: 18px">Ở đâu</p>
<p class="serif" style="font-weight: 600; font-size: 21px; line-height: 1.3; margin-top: 2px">Bờ đông vịnh Suez <span class="cert" style="font-size: 13px">phỏng đoán</span></p>
<p class="small" style="margin-top: 2px">{place_note}</p>
<button type="button" class="btn-q" style="margin-top: 10px; width: 100%; justify-content: space-between; background: var(--paper)"><span><span style="color: var(--ink3); font-weight: 400">Tuyến:</span> phía nam</span>[[i:chev-d:16]]</button>
<p class="kick" style="margin-top: 18px; margin-bottom: 8px">Ai có mặt</p>
<div class="ppl">{ppl}</div>
<span style="flex: 1"></span>
<div style="margin: 0 -22px; border-top: 1px solid var(--rule2)">
<a href="#" class="row" style="padding: 6px 22px">[[i:chev-l:16]]<span style="flex: 1"><span class="s">Trước</span><b style="font-size: 15px; font-weight: 500">{prev}</b></span></a>
<a href="DocChuyen.dc.html" class="row" style="padding: 6px 22px; border-bottom: 0"><span style="flex: 1"><span class="s" style="color: var(--rubric); font-weight: 600">Tiếp theo</span><b style="font-size: 16px">{nxt}</b></span>[[i:arrow-r:18]]</a>
</div>
</aside>'''

open(f'{INC}/rail-left-21.html', 'w').write(left(21))
open(f'{INC}/rail-left-22.html', 'w').write(left(22))
open(f'{INC}/rail-right-21.html', 'w').write(right(21, '[[blob:map-exodus-21-@theme]]', 'Chặng này: Ê-tam → Bờ đông vịnh Suez', 'Nơi lên bờ theo giả thuyết phía nam.', ['Môi-se', 'Pha-ra-ôn', 'Dân Y-sơ-ra-ên'], '20 · Trụ mây, trụ lửa', '22 · Bài ca của Môi-se', (108, 20), (176, 142), 21))
open(f'{INC}/rail-right-22.html', 'w').write(right(22, '[[blob:map-exodus-21-@theme]]', 'Vẫn ở nơi này từ sự kiện 21.', 'Nơi lên bờ theo giả thuyết phía nam.', ['Môi-se', 'Mi-ri-am', 'Dân Y-sơ-ra-ên'], '21 · Vượt Biển Đỏ', '23 · Ma-ra và Ê-lim', (None, None), (176, 142), 22))
print('rails written')
