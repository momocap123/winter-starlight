export function setupLetter(){
{
 const letter = document.querySelector('#letter');
 document.querySelector('#read-letter').onclick = () => {
   letter.showModal();
   const paper = letter.querySelector('.paper');
   paper.scrollTop = 0;
   paper.focus({preventScroll:true});
 };
 letter.querySelectorAll('button').forEach(button=>button.onclick=()=>letter.close());
 letter.onclick = e=>{if(e.target===letter)letter.close()};
 letter.onkeydown = e=>e.stopPropagation();
 letter.onwheel = e=>e.stopPropagation();
}
}