const briefingPages = [null,4,6,13,15,18,20,22,42,46,49,55,57,59,61,15,62,67,70,72,74,76,79,82,85,87,89,91,93,95,97,100,102,104,106,108,111,113,115,117,120,122,124,134,137,140,143,146,149,151,153,155,158,160,162,164,166,168,170,172,174,177,179,182,189,191,194,203,205,208,210,212,214,216,218,221,223,225,228,230,232,234,236,238,240,242,244,246,249,251,253,255,257,259,261,263,265,267,269,271,273,275,277,279,281,283,285,287,289,291,293,295,297,299,301,303,305,307,309,311,313,315,317,319,321,326,329,331,333,335,337,339,341,343,346,348,350,352,354,356,358,362,364,367,369,371,373,375,377,379];
const lookup = document.getElementById('lookup');
lookup.hidden = false;
lookup.addEventListener('submit', event => {
  event.preventDefault();
  const page = briefingPages[document.getElementById('project-number').valueAsNumber];
  if (page) location.href = 'https://documents.theblackvault.com/documents/mkultra/MKULTRA2/DOC_0000190090/DOC_0000190090.pdf#page=' + page;
});
