// Original 2D adaptation design profiles based on owner-supplied reference sheets.
export const cast = Object.freeze([
 {id:'bramble',name:'Bramble',species:'bear',palette:{body:'#ad6b37',belly:'#e6b47c',accessory:'#d9a62b'},accessories:['mustard scarf','brown boots'],personality:'gentle, funny, clumsy'},
 {id:'grace',name:'Grace',species:'human',palette:{hair:'#a34e29',skin:'#efb17f',shirt:'#a2d9ea',overalls:'#427ba9',boots:'#537e42'},accessories:['blue denim overalls','green boots'],personality:'caring, adventurous'},
 {id:'oliver',name:'Oliver',species:'owl',palette:{body:'#d69c54',face:'#fff1d5',vest:'#825132'},accessories:['round glasses','brown vest'],personality:'clever, thoughtful'},
 {id:'pip',name:'Pip',species:'squirrel',palette:{body:'#b95526',belly:'#f3cf9a',outfit:'#69764a'},accessories:['green pilot hat','green jacket','brown boots'],personality:'energetic, mischievous'},
 {id:'barnaby',name:'Barnaby',species:'turtle',palette:{body:'#a49b48',shell:'#827241',belly:'#deb86c',bow:'#bb3838'},accessories:['red bow tie','pink and yellow shell flowers'],personality:'patient, friendly'}
]);
export const railwayWorld = Object.freeze({locations:['forest station','flower meadow','wooden bridge','village','hill tunnel'],vehicles:['little steam train','colorful passenger train','tiny maintenance train'],style:'original rounded preschool 2D artwork, pastel skies, colorful scenery, expressive faces',musicDefault:false});
export function castById(id){return cast.find(character=>character.id===id);}
