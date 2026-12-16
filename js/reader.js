function node(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;}
function linkedText(text, href) {
 if (typeof href === "string") {
  try {
   const url = new URL(href);
   if (url.protocol === "http:" || url.protocol === "https:") {
    const link = node("a", text);
    link.href = url.href;
    return link;
   }
  } catch {
   // Keep the source readable if its URL is malformed.
  }
 }
 return document.createTextNode(text);
}
export function render(record,target){
 const fragment=document.createDocumentFragment();
 fragment.append(node("h1",record.title));
 if(record.date){const date=node("time",record.date);date.dateTime=record.date;fragment.append(date);}
 for(const block of record.blocks){
  switch(block.type){
   case "paragraph": {
    const paragraph = node("p", block.text);
    if (Array.isArray(block.parts)) {
     for (const part of block.parts) {
      if (typeof part === "string") {
       paragraph.append(document.createTextNode(part));
      } else if (typeof part?.text === "string") {
       paragraph.append(linkedText(part.text, part.href));
      }
     }
    }
    fragment.append(paragraph);
    break;
   }
   case "heading":fragment.append(node("h2",block.text));break;
   case "quote": {
    const quote = node("blockquote");
    quote.append(node("p", block.text));
    if (block.source) {
     const citation = node("cite");
     citation.append(linkedText(block.source, block.sourceUrl));
     quote.append(citation);
    }
    fragment.append(quote);
    break;
   }
   case "image":{const url=new URL(block.src,location.href);if(!["http:","https:"].includes(url.protocol))break;const figure=node("figure");const img=node("img");img.src=url.href;img.alt=block.alt||"";figure.append(img);if(block.caption)figure.append(node("figcaption",block.caption));fragment.append(figure);break;}
   case "reference": {
    const reference = node("p");
    reference.append(linkedText(block.text, block.href));
    fragment.append(reference);
    if (Array.isArray(block.passage) && block.passage.length) {
     const passage = node("blockquote");
     for (const verse of block.passage) {
      passage.append(node("p", verse));
     }
     fragment.append(passage);
    }
    break;
   }
   case "references": {
    const section = node("section");
    section.append(node("h2", block.title || "References"));
    const list = node("ul");
    for (const item of block.items || []) {
     const entry = node("li");
     if (typeof item === "string") {
      entry.textContent = item;
     } else if (typeof item?.text === "string") {
      entry.append(linkedText(item.text, item.href));
     } else {
      continue;
     }
     list.append(entry);
    }
    section.append(list);
    fragment.append(section);
    break;
   }
  }
 }
 target.replaceChildren(fragment);
 document.title=record.title+" | Devotional Docket";
}
