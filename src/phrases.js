/* Cụm và cấu trúc hay gặp khi người Mỹ nói. Mỗi dòng: mẫu tìm | nghĩa.
   Trong mẫu: a/b là chọn một, (…) là phần có thể có, * là một tới ba từ bất kỳ. Dòng bắt đầu bằng = là cấu trúc câu. */
const PHRASES = `
figure/figures/figured/figuring (it/this/that/them) out|tìm ra, hiểu ra cách
end/ends/ended/ending up|rốt cuộc thì, cuối cùng lại
come/comes/came/coming up with|nghĩ ra (ý tưởng, giải pháp)
find/finds/found/finding out|phát hiện ra, biết được
point/points/pointed/pointing out|chỉ ra, nêu ra
run/runs/ran/running out of|hết, cạn
run/runs/ran/running into|tình cờ gặp, vướng phải
get/gets/got/getting rid of|bỏ đi, tống khứ
get/gets/got/getting used to|quen dần với
get/gets/got/getting over|vượt qua (chuyện buồn, nỗi sợ)
get/gets/got/getting through|vượt qua, làm cho xong
get/gets/got/getting along|hòa hợp với nhau
get/gets/got/getting back to|quay lại, trả lời sau
get/gets/got/getting stuck|bị kẹt
get/gets/got/getting started|bắt đầu
get/gets/got/getting to know|làm quen, tìm hiểu dần
get/gets/got/getting it done|làm cho xong
look/looks/looked/looking forward to|mong chờ (sau đó là V-ing)
look/looks/looked/looking into|tìm hiểu, xem xét
look/looks/looked/looking up to|ngưỡng mộ
look/looks/looked/looking back|nhìn lại, nghĩ lại
take/takes/took/taking advantage of|tận dụng, lợi dụng
take/takes/took/taking care of|chăm sóc, lo liệu
take/takes/took/taking a look|xem qua
take/takes/took/taking (*) for granted|coi là đương nhiên
take/takes/took/taking (*) into account|tính đến, cân nhắc tới
take/takes/took/taking place|diễn ra
take/takes/took/taking your/my/their time|từ từ, không vội
make/makes/made/making sense|hợp lý, dễ hiểu
make/makes/made/making sure|đảm bảo, nhớ chắc rằng
make/makes/made/making up (your/my/their) mind|quyết định
make/makes/made/making a difference|tạo khác biệt, có ích
make/makes/made/making it work|xoay xở cho ổn
make/makes/made/making progress|tiến bộ
make/makes/made/making the most of|tận dụng tối đa
give/gives/gave/giving up|bỏ cuộc, từ bỏ
give/gives/gave/giving (it/this) a try/shot|thử một lần
go/goes/went/going through|trải qua
go/goes/went/going over|xem lại, điểm lại
go/goes/went/going ahead|cứ làm đi, tiến hành
go/goes/went/going on and on|nói mãi không dứt
keep/keeps/kept/keeping in mind|nhớ rằng, lưu ý
keep/keeps/kept/keeping track of|theo dõi
keep/keeps/kept/keeping up with|theo kịp
keep/keeps/kept/keeping in touch|giữ liên lạc
put/puts/putting off|trì hoãn
put/puts/putting together|ráp lại, soạn ra
put/puts/putting up with|chịu đựng
set/sets/setting up|sắp đặt, thiết lập
show/shows/showed/showing up|xuất hiện, có mặt
turn/turns/turned/turning into|biến thành
turn/turns/turned/turning down|từ chối, vặn nhỏ
break/breaks/broke/breaking down|chia nhỏ ra, bị hỏng
bring/brings/brought/bringing up|nhắc tới, nêu ra
carry/carries/carried/carrying on|tiếp tục
catch/catches/caught/catching up|bắt kịp, hỏi thăm nhau
deal/deals/dealt/dealing with|xử lý, đối mặt với
grow/grows/grew/growing up|lớn lên
hang/hangs/hung/hanging out|đi chơi, tụ tập
hold/holds/held/holding on|đợi chút, bám chặt
let/lets/letting go of|buông bỏ
let/lets/letting (me/us/you) know|báo cho biết
move/moves/moved/moving on|chuyển sang, bước tiếp
pay/pays/paid/paying attention|chú ý
pay/pays/paid/paying off|đem lại kết quả, trả hết nợ
pick/picks/picked/picking up|nhặt, đón, học lỏm được
reach/reaches/reached/reaching out|liên hệ, chủ động nhắn
rely/relies/relied/relying on|dựa vào
stand/stands/stood/standing out|nổi bật
start/starts/started/starting over|làm lại từ đầu
stick/sticks/stuck/sticking with/to|kiên trì theo, bám theo
work/works/worked/working out|ổn thỏa, tập thể dục
wrap/wraps/wrapped/wrapping up|kết thúc, gói lại
follow/follows/followed/following up|nhắc lại, liên hệ tiếp
sign/signs/signed/signing up|đăng ký
speak/speaks/spoke/speaking up|lên tiếng, nói to lên
slow/slows/slowed/slowing down|chậm lại
calm/calms/calmed/calming down|bình tĩnh lại
think/thinks/thought/thinking through|nghĩ cho kỹ
think/thinks/thought/thinking twice|nghĩ lại cho kỹ
dive/dives/dived/diving into|đi sâu vào
narrow/narrows/narrowed/narrowing (it) down|thu hẹp lại
boil/boils/boiled down to|chung quy lại là
come/comes/came/coming across|bắt gặp, tạo ấn tượng là
come/comes/came down to|chung quy là do
have/has/had/having a hard time|chật vật khi (sau đó là V-ing)
have/has/had/having trouble|gặp khó khăn khi (sau đó là V-ing)
have/has/had to do with|có liên quan tới
have/has/had no idea|không hề biết
have/has/had a point|nói có lý
do/does/did/doing (my/your/their/our) best|cố hết sức
change/changes/changed/changing (my/your/their) mind|đổi ý
play/plays/played/playing a role|đóng vai trò
spend/spends/spent/spending time|dành thời gian (sau đó là V-ing)
step/steps/stepped/stepping out of|bước ra khỏi
comfort zone|vùng an toàn
be/is/are/was/were/been/being able to|có thể, làm được
be/am/is/are/was/were/i'm/we're/they're about to|sắp sửa
be/is/are/was/were/i'm/it's/you're/we're/they're supposed to|đáng lẽ phải, theo quy định thì
be/am/is/are/was/were/i'm/you're/we're worried about|lo về
be/is/are/was/were/i'm/you're/we're/they're willing to|sẵn lòng
be/is/are/was/were/i'm/you're/we're/they're aware of|nhận thức được
be/is/are/was/were/i'm/we're/you're/they're in charge of|phụ trách
it's/is/was up to you/me/us/them|tùy, do ai quyết định
tend/tends/tended to|thường hay, có xu hướng
no matter what/how/where/who/when|bất kể
as long as|miễn là
as soon as|ngay khi
as far as i know|theo mình biết
as well as|cũng như
at the end of the day|suy cho cùng
at first glance|thoạt nhìn
at some point|đến một lúc nào đó
at least|ít nhất là
all of a sudden|bỗng nhiên
all the time|lúc nào cũng
all over the place|khắp nơi, lộn xộn
a couple of|một vài
a bunch of|một đống, nhiều
a ton of|rất nhiều
tons of|rất nhiều
a lot more|nhiều hơn hẳn
by the way|nhân tiện
by the time|vào lúc mà
on the other hand|mặt khác
on top of that|thêm vào đó
on purpose|cố ý
on a daily basis|hằng ngày
over and over|lặp đi lặp lại
over time|dần theo thời gian
once in a while|thỉnh thoảng
every once in a while|lâu lâu một lần
in the long run|về lâu dài
in the first place|ngay từ đầu
in other words|nói cách khác
in terms of|xét về mặt
in a way|theo một cách nào đó
in case|phòng khi
in general|nhìn chung
in the middle of|đang giữa lúc
for the most part|phần lớn là
for some reason|không hiểu sao
for sure|chắc chắn
for a while|một thời gian
from scratch|từ con số không
from now on|từ giờ trở đi
right away|ngay lập tức
sooner or later|sớm muộn gì
so far|cho tới giờ
step by step|từng bước một
more or less|ít nhiều, gần như
more often than not|thường thì
back and forth|qua lại
first of all|trước hết
last but not least|cuối cùng nhưng không kém phần quan trọng
to be honest|nói thật là
to be fair|công bằng mà nói
to some extent|ở mức nào đó
believe it or not|tin hay không thì
long story short|nói ngắn gọn là
when it comes to|khi nói đến
kind/sort of like|kiểu như là
or something like that|hoặc gì đó tương tự
and so on|vân vân
that being said|dù vậy
that said|dù vậy
speaking of|nhắc tới
instead of|thay vì
rather than|thay vì, hơn là
regardless of|bất kể
due to|do, vì
thanks to|nhờ có
a big deal|chuyện to tát
no big deal|không có gì to tát
worth it|đáng công
on the same page|hiểu ý nhau, cùng quan điểm
the bottom line|điều cốt lõi
the big picture|bức tranh tổng thể
a good fit|phù hợp
a piece of cake|dễ như ăn bánh
word of mouth|truyền miệng
trial and error|thử rồi sửa dần
pros and cons|ưu và nhược điểm
ups and downs|lúc thăng lúc trầm
=it turns/turned out (that)|hóa ra là
=the thing is|vấn đề là, chuyện là
=the point is|ý chính là
=the reason (why) * is|lý do … là
=what i mean is|ý mình là
=what i'm saying is|điều mình muốn nói là
=what i like about|điều mình thích ở
=what matters is|điều quan trọng là
=here's the thing|chuyện là thế này
=that's why|đó là lý do
=that's how|đó là cách mà
=that's what|đó là điều mà
=not only|không chỉ … mà còn
=used to|trước đây từng (giờ không còn)
=i wish i/you/we|giá mà
=would rather|thà, thích … hơn
=had better/you'd better|tốt hơn là nên
=might as well|thôi thì cứ
=can't help but|không thể không
=there's no way|không đời nào
=there's no point in|chẳng ích gì khi
=it's not that * it's|không phải là … mà là
=it takes (*) to|cần … để
=it's hard/easy to|khó hoặc dễ để
=it's worth|đáng để (sau đó là V-ing)
=the more * the more|càng … càng
=the best way to|cách tốt nhất để
=one of the most|một trong những … nhất
=if i were you|nếu mình là bạn
=what if|nếu như … thì sao
=how come|sao lại (hỏi lý do, thân mật)
=let's say|giả sử, ví dụ như
=i was wondering if|không biết là … có được không
=i'm not sure if/whether|mình không chắc là … có không
=i feel like|mình có cảm giác là
=i'd say|theo mình thì
=would you mind|bạn có phiền … không (sau đó là V-ing)
=do you mind if|bạn có phiền nếu
=don't get me wrong|đừng hiểu lầm mình
=make/makes/made it easier/harder to|làm cho dễ hoặc khó … hơn
=so * that i/you/we/it/they|quá … đến nỗi
=too * to|quá … nên không thể
=even though|mặc dù
=unless you/we/i/they|trừ khi
=whether or not|dù có hay không
=whether you * or|dù bạn … hay
`.trim().split('\n').map(l => {
  const [p, m] = l.replace(/^=/, '').split('|');
  const re = p.replace(/\((\w[^)]*) ([^)]*)\)/g, '($1_$2)').split(' ').reduce((o, w) => {
    const x = w.replace(/[()]/g, ''), r = x === '*' ? "[a-z0-9']+(?: [a-z0-9']+){0,2}" : '(?:' + x.split('/').join('|') + ')';
    return o + (w[0] === '(' ? `(?: ${r})?` : (o ? ' ' : '') + r) }, '');
  return { m, form: l[0] === '=', re: new RegExp('(?:^| )(' + re + ')(?= |$)') } });

const plainW = w => w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, '');
/* Tìm cụm trong các câu: trả về [{n: câu, a, b: từ đầu và từ cuối, t, m, form}], mỗi cụm một lần */
function suggest(lines) {
  const out = [], rows = lines.map(s => s.t.split(' ').map(plainW).join(' ')), used = new Set();
  for (const p of PHRASES) for (let n = 0; n < rows.length; n++) { const h = rows[n].match(p.re); if (!h) continue;
    const at = h.index + (h[0].length - h[1].length), a = rows[n].slice(0, at).split(' ').length - 1, b = a + h[1].split(' ').length - 1;
    if (out.some(o => o.n === n && o.a <= b && a <= o.b)) continue; const ws = lines[n].t.split(' '); out.push({ n, a, b, t: cutW(ws, a, b), m: p.m, form: p.form }); break }
  return out.sort((x, y) => x.n - y.n || x.a - y.a) }
const cutW = (ws, a, b) => ws.slice(a, b + 1).join(' ').replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '');
/* Tìm một cụm có sẵn (do Claude chọn) trong lời thoại */
function locate(lines, phrase) { const q = phrase.trim().split(/\s+/).map(plainW).filter(Boolean); if (!q.length) return null;
  for (let n = 0; n < lines.length; n++) { const ws = lines[n].t.split(' '), w = ws.map(plainW); for (let a = 0; a + q.length <= w.length; a++) if (q.every((x, k) => x === w[a + k])) return { n, a, b: a + q.length - 1, t: cutW(ws, a, a + q.length - 1) } } return null }
if (typeof module !== 'undefined') module.exports = { PHRASES, suggest, locate };
