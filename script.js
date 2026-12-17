const theme = document.querySelector('#theme');
function setTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    theme.setAttribute('aria-label', dark ? '切换到浅色' : '切换到深色');
    theme.querySelector('path').setAttribute('d',dark ?
        'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1' :
        'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z');
}
try { setTheme(localStorage.getItem('lew.theme') === 'dark'); } catch {}
theme.onclick = () => {
    const dark = !document.documentElement.classList.contains('dark');
    setTheme(dark);
    try { localStorage.setItem('lew.theme', dark ? 'dark' : 'light'); } catch {}
};

// Draw layered ridgelines at a fixed seed so the landscape stays still on reload.
function landscape() {
    let seed = 618;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const svg = document.querySelector('#hills');
    function path(d, fill) {
        const p = document.createElementNS(svg.namespaceURI,'path');
        p.setAttribute('d',d); p.setAttribute('fill',fill); svg.append(p);
    }
    const ridges = [
        ['#c9dcf2',[214,188,200,173,158,170,125,152,191,167,137,156,112,165,132,120,95]],
        ['#a4c4e9',[238,222,196,210,200,185,206,173,161,180,207,189,170,157,173,141,114]],
        ['#779fd5',[240,245,265,252,233,232,198,218,212,232,228,211,206,187,178,159,144]],
        ['#4677bb',[285,259,267,263,283,261,244,250,268,263,242,245,219,204,209,182,163]],
        ['#28569a',[310,312,283,274,260,274,298,281,293,287,280,261,257,235,223,202,194]],
        ['#183d76',[363,358,336,315,312,326,332,331,338,319,317,302,283,279,263,237,226]]
    ];
    ridges.forEach(([color, heights], layer) => {
        for(let n=0;n<6;n++){
            heights=heights.flatMap((y,i,a)=> i+1<a.length ?
                [y,(y+a[i+1])/2+(random()-.5)*17*Math.pow(.66,n)] : [y]);
        }
        let trees='';
        const points=heights.map((y,i)=>{
            const x=920*i/(heights.length-1);
            if(layer>=4 && random()>.56){
                const h=(layer===5?25:10)*(.15+random())*(.6+x/1600);
                const w=h*.16;
                trees+='M'+x.toFixed(1)+' '+(y-h).toFixed(1)+'l-'+w.toFixed(1)+' '+(h+3).toFixed(1)+'h'+(2*w).toFixed(1)+'Z';
            }
            return x.toFixed(1)+' '+y.toFixed(1);
        });
        path('M'+points.join('L')+'V365H0Z'+trees,color);
    });
}
landscape();

if (document.querySelector('#practice')) initDailyQuestion();

function initDailyQuestion() {
const questions = [
    ["你生活环境小时候和现在的不同", "How has your living environment changed from childhood to now?"],
    ["大城市房屋短缺需要政府负责吗", "Do you think the housing shortage in big cities should be solved only by the government?"],
    ["儿童教育的主体是家长还是学校", "Who should be responsible for children's education — parents or schools?"],
    ["毕业后选择大公司还是小公司", "After graduation, would you choose a big company or a small company?"],
    ["年轻人没有什么可以教老人的吗", "Some people say young people have nothing to teach the elderly. Do you agree?"],
    ["公园是否应该免费开放", "Should parks be free and open to the public?"],
    ["你收到的最好的礼物", "What is the best gift you ever received?"],
    ["越来越多的人选择移民，你的选择是什么？", "More and more people are choosing to immigrate. What would you choose?"],
    ["用一件事或动物形容自己 / 影响你性格的因素", "If you had to use one thing to describe yourself, what would it be? And why?"],
    ["生命中最幸福的时刻", "What was the happiest moment in your life?"],
    ["给十岁自己的建议", "If you could give advice to your ten-year-old self, what would it be?"],
    ["最有趣的人", "Describe the most interesting person you know."],
    ["大学生是否应该做兼职？", "Do you think college students should take part-time jobs?"],
    ["更喜欢独自旅行还是和朋友一起旅行？", "Do you prefer traveling alone or with friends?"],
    ["对于孩子的成功，同学还是家长影响更大？", "For a child's success, do peers or parents have a bigger influence?"],
    ["成功的一项技能", "Describe a skill you succeeded in mastering."],
    ["童年目标与长大后目标的差别", "How did your goals change from childhood to adulthood?"],
    ["今日事今日毕，你怎么看？", "Do you agree that we should never put off until tomorrow what we can do today?"],
    ["如果能乘热气球在城市上空飞，选哪个城市？", "If you could fly over any city in a hot-air balloon, which city would you choose and why?"],
    ["坚持一份工作还是频繁换工作？", "Would you prefer to stay in one job for a long time or change jobs frequently?"],
    ["如果能参加一个奥运项目，你会选什么？", "If you could compete in one Olympic event, which event would you choose?"],
    ["如果变成超人，你最想拥有哪种超能力？", "If you could have one superpower, what would it be and how would you use it?"],
    ["你最喜欢的网站是什么？你用它做什么？它和其他网站有什么区别？", "What is your favorite website? What do you use it for, and how is it different from other websites?"],
    ["你在大学最喜欢的课程是什么？", "What was your favorite course at university, and why did you enjoy it?"],
    ["海外留学有哪些优缺点？", "What are the advantages and disadvantages of studying abroad?"],
    ["介绍最近看的一部电影", "Tell me about a film you watched recently. What did you think of it?"],
    ["推荐一个外国朋友来中国必去的景点", "Which place in China would you recommend to a foreign friend, and why?"],
    ["如果有一百万元人民币，你会做什么？", "What would you do if you received one million yuan?"],
    ["用一件事物代表中国，你会选择什么？", "If you had to choose one object to represent China, what would you choose?"],
    ["未来的交通问题会改善还是恶化？", "Do you think traffic problems will get better or worse in the future?"],
    ["介绍一次你参加过的特别成功的活动", "Describe one of the most successful events you have taken part in. What made it successful?"],
    ["分数能否激励学生学习？", "Do you think grades encourage students to learn? Why or why not?"],
    ["什么节日让你印象最深？为什么？", "Which festival has left the strongest impression on you, and why?"],
    ["你做过的最困难的事情是什么？", "What is the most difficult thing you have ever done? How did you deal with it?"],
    ["讲一次失败或成功的经历", "Describe a time when you failed or succeeded. What did you learn?"],
    ["时尚对男性和女性同样重要吗？", "Is fashion equally important to men and women?"],
    ["男性在工作中是否比女性有优势？", "Do men have an advantage over women in the workplace?"],
    ["如果能成为摇滚明星，你会选择谁？", "If you could be any rock star, who would you choose and why?"],
    ["你怎么看网购？", "What do you think about online shopping?"],
    ["电影最重要的部分是什么？", "What do you think is the most important part of a movie?"],
    ["如果科技能解决翻译问题，还有必要学外语吗？", "If technology could translate everything for us, would we still need to learn foreign languages?"],
    ["人工智能会取代人类吗？", "Do you think artificial intelligence will eventually replace human beings?"],
    ["进步总是好的吗？", "Do you agree or disagree that progress is always good?"],
    ["电子游戏能缓解焦虑吗？", "Can playing video games help people feel less anxious?"],
    ["没付出就没有收获——你怎么看？", "Do you agree with the saying “No pain, no gain”?"],
    ["工作中最重要的是钱吗？", "Do you think salary is the most important part of a job?"],
    ["你喜欢和家人还是和朋友在一起？", "Do you prefer spending time with family or friends?"],
    ["乡村还是城市生活？", "Would you rather live in the countryside or in a city?"],
    ["听音乐学习还是集中精力做一件事？", "Do you prefer listening to music while studying or focusing on one thing at a time?"],
    ["边听音乐学习还是集中注意力（重复题）", "Do you like to study with music, or do you prefer complete silence?"],
    ["谈一个你的邻居", "Describe one of your neighbors."],
    ["父母是最好的老师吗？", "Do you agree or disagree that parents are the best teachers? Give specific reasons and examples."],
    ["大部分网络信息都不准确，你同意吗？", "Do you agree that most information on the internet is inaccurate?"],
    ["如果时间旅行，想见谁？", "If you could travel through time, who would you like to meet?"],
    ["最喜欢的城市", "What is your favorite city, and why?"],
    ["详细旅行计划还是自由旅行？", "Do you prefer planning every detail of a trip or traveling without a fixed schedule?"],
    ["怎么看待中国传统中重视儿子的现象？", "What do you think of the traditional preference for sons in some Chinese families?"],
    ["我们该如何保护我们的历史？", "How can we protect our history?"],
    ["快餐不健康，所以我们应该禁止它。你同意还是不同意？", "Fast food is unhealthy, so we should ban it. Do you agree or disagree?"],
    ["对环境的破坏是否是人们生活水平提高的必然结果？", "Does a better standard of living always lead to damage to the environment?"],
    ["应该限制人们在餐厅和剧院等公共场合使用手机吗？", "Do you agree that phone use should be limited in public places like restaurants and theaters?"],
    ["从书本或工作中你学到的重要知识是什么？", "What is an important lesson you learned from books or work?"],
    ["你做过最特别的一道菜是什么？为什么特别？", "What is the most unusual dish you have ever made, and why was it special?"]
];
const now = new Date();
let selected = (Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(2026,11,17))/86400000)%questions.length+questions.length)%questions.length;
function showQuestion() {
    const [cn,en] = questions[selected];
    document.querySelector('#number').textContent = 'Q'+String(selected+1).padStart(2,'0');
    document.querySelector('#cn').textContent = cn;
    document.querySelector('#en').textContent = en;
    document.querySelector('#practice').href = document.querySelector('#english a[href*="mode=idea"]').href.split('#')[0]+'#q'+(selected+1);
}
document.querySelector('#shuffle').onclick = () => {
    selected=(selected+1+Math.floor(Math.random()*(questions.length-1)))%questions.length;
    showQuestion();
};
showQuestion();
}
