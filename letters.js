const letters=[
 ['Твоя улыбка','Мам, я смотрю на эту фотографию и сам начинаю улыбаться. Как же я люблю твою улыбку.','smile','Мама улыбается'],
 ['Прогулка вдвоём','Мам, я хотел бы сейчас идти с тобой рядом. Мы бы остановились у воды и смотрели, как бабочки садятся на цветы.','walk','Мама на зелёной аллее'],
 ['Обнимаю тебя','Я знаю, как ты любишь бабочек. Поэтому собрал их в этом саду для тебя. Мам, я тебя очень люблю. Твой Илья.','evening','Вечерний портрет мамы']
];
export function showLetter(i,seen){
 const [title,body,file,alt]=letters[i];
 const byId=id=>document.getElementById(id);
 seen.add(i);
 byId('letterTitle').textContent=title;
 byId('letterText').textContent=body;
 const photo=byId('photo');
 photo.alt=alt;photo.src=file+'.webp';photo.hidden=false;
 byId('letter').showModal();byId('letter').scrollTop=0;
}
