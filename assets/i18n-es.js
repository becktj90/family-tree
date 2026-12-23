/* Our Family Tree: Spanish interface text.
   Loaded before assets/i18n.js, which does the switching. English is the default and lives in the page itself;
   this file only says how each piece of English interface text reads in Spanish.

   What is translated: menus, buttons, headings, labels, helper text, relationship words and dates.
   What is not: names, places, quoted records and source citations (kept exactly as written), and the long
   story paragraphs and picture descriptions, which stay in English. Anything that has no entry here is simply
   left in English, so nothing is ever blanked out or broken.

   Keys are the English text with a plain apostrophe (the page's curly apostrophes are normalised before the lookup). */
(function(){
"use strict";

var EXACT = {
/* ---- header, reading panel, footer ---- */
"Skip to the page":"Saltar al contenido",
"Our Family Tree":"Nuestro Árbol Familiar",
"Reading size":"Tamaño de letra",
"Letter size":"Tamaño de letra",
"Small":"Pequeño", "Medium":"Mediano", "Large":"Grande", "Largest":"Muy grande",
"Page colors":"Colores de la página",
"Dark letters on warm paper":"Letras oscuras sobre papel crema",
"Light letters on navy":"Letras claras sobre azul marino",
"Illustration":"Ilustración",
"Share this film":"Compartir esta película", "Share this record":"Compartir este documento", "Share this page":"Compartir esta página", "Share":"Compartir", "Link copied":"Enlace copiado",
"Painting":"Pintura", "Paintings":"Pinturas", "Paintings of the places":"Pinturas de los lugares",
"The Atlantic crossing":"La travesía del Atlántico",
"Names, dates, and places come from the family's records. Where the records disagree, the person's page says so. For living family, only the birth year is shown.":
  "Los nombres, las fechas y los lugares provienen de los documentos de la familia. Cuando los documentos no coinciden, la página de la persona lo dice. De los familiares vivos solo se muestra el año de nacimiento.",
"Phillip Beck serves in the United States Air Force — as the family remembers it.":"Phillip Beck sirve en la Fuerza Aérea de los Estados Unidos, según lo recuerda la familia.",
"The page image is not copied here.":"La imagen de la página no se copia aquí.",
"Our family archive":"Nuestro archivo familiar",
/* ---- home page keepsake (photographs on the 1881 crossing map) ---- */
"Photographs from four of the families":"Fotografías de cuatro de las familias",
"Littlefield family, about 1910":"Familia Littlefield, hacia 1910",
"Tovar wedding":"Boda Tovar",
"McClain family":"Familia McClain",
"Sarah Edsall":"Sarah Edsall",
"Frank and Celia Littlefield with eight of their children, about 1910":"Frank y Celia Littlefield con ocho de sus hijos, hacia 1910",
"Wedding portrait of Guadalupe and Nicolasa Tovar":"Retrato de boda de Guadalupe y Nicolasa Tovar",
"Walter McClain, Dora Miller and baby Bertha, about 1906":"Walter McClain, Dora Miller y la bebé Bertha, hacia 1906",
"Portrait labelled Sarah Catherine Edsall":"Retrato rotulado como Sarah Catherine Edsall",
"Studio portrait, probably about 1905 to 1915.":"Retrato de estudio, probablemente de entre 1905 y 1915.",
"Read Edgar's story":"Leer la historia de Edgar",
"Black letters on white":"Letras negras sobre blanco",
"Main":"Principal",
"Home":"Inicio",
"Send a photo or a correction":"Enviar una foto o una corrección",
"Names, dates, and places come from the family's records and the verified family research of December 2026. Where the records disagree, the disagreement is shown on the person's page, not hidden. For living family, only the birth year is shown.":
  "Los nombres, las fechas y los lugares provienen de los documentos de la familia y de la investigación familiar verificada de diciembre de 2026. Cuando los documentos no coinciden, la discrepancia se muestra en la página de la persona, no se oculta. De los familiares vivos solo se muestra el año de nacimiento.",
"The oak seal is a new design made for this family site in 2026. It is not an inherited coat of arms or an old family mark.":
  "El sello del roble es un diseño nuevo, hecho en 2026 para este sitio familiar. No es un escudo heredado ni una antigua marca de la familia.",

/* ---- menus and section names ---- */
"Tree":"Árbol", "Family tree":"Árbol familiar", "People":"Personas", "Families":"Familias", "Story":"Historia",
"Records":"Documentos", "Films":"Películas", "Pictures":"Imágenes", "Timeline":"Cronología", "Photos":"Fotos", "Scenes":"Escenas",
"Sections of this site":"Secciones de este sitio",

/* ---- home ---- */
"Zero":"Cero","One":"Una","Two":"Dos","Three":"Tres","Four":"Cuatro","Five":"Cinco","Six":"Seis","Seven":"Siete","Eight":"Ocho","Nine":"Nueve","Ten":"Diez",
"Eleven":"Once","Twelve":"Doce","Thirteen":"Trece","Fourteen":"Catorce","Fifteen":"Quince","Sixteen":"Dieciséis","Seventeen":"Diecisiete","Eighteen":"Dieciocho","Nineteen":"Diecinueve","Twenty":"Veinte",
"families, one family tree":"familias, un solo árbol familiar",
"Follow any thread from where a family's records begin to the family we are today. Tap a name to read its story and meet its people.":
  "Sigue cualquier hilo desde donde empiezan los documentos de una familia hasta la familia que somos hoy. Toca un apellido para leer su historia y conocer a su gente.",
"Find a person":"Buscar a una persona",
"See all":"Ver a todas las", "people":"personas",
"Drag around the tree and tap anyone":"Recorre el árbol arrastrando y toca a quien quieras",
"Look up anyone by name, place or year":"Busca a quien quieras por nombre, lugar o año",
"Each family's story, photos, records and films":"La historia, las fotos, los documentos y las películas de cada familia",
"How the families crossed oceans and met":"Cómo las familias cruzaron océanos y se encontraron",
"Census sheets and papers in their own hand":"Hojas de censo y papeles escritos de su puño y letra",
"Short narrated family films and maps":"Cortometrajes familiares narrados y mapas",
"Photographs, grouped by family":"Fotografías, agrupadas por familia",
"What happened, and when":"Qué pasó y cuándo",
"Where the families meet":"Donde se encuentran las familias",
"The journeys":"Los viajes",
"Family films":"Películas de familia",
"All films":"Todas las películas",
"Film maps":"Mapas de las películas",
"In their own time, by hand":"En su propia época, escrito a mano",
"Census sheets and other old papers, with what they say and where each original is kept.":
  "Hojas de censo y otros papeles antiguos, con lo que dicen y dónde se conserva cada original.",
"See all the records":"Ver todos los documentos",
"Help us fill in the story":"Ayúdanos a completar la historia",
"Do you have a":"¿Tienes una",
"photo":"foto",
"we have not seen, a":"que no hayamos visto, una",
"date or name":"fecha o un nombre",
"that does not look right, or a":"que no parezca correcto, o un",
"memory":"recuerdo",
"- of grandparents, of the old houses, of family gatherings - that should be written down before it fades?":
  "—de los abuelos, de las casas de antes, de las reuniones familiares— que debería quedar escrito antes de que se desvanezca?",
"— of grandparents, of the old houses, of family gatherings — that should be written down before it fades?":
  "—de los abuelos, de las casas de antes, de las reuniones familiares— que debería quedar escrito antes de que se desvanezca?",
"A phone photo of an old picture, or a short note, is fine. Nothing is too small: one corrected date can fix a whole branch.":
  "Basta con una foto de celular de una imagen antigua, o una nota breve. Nada es demasiado pequeño: una sola fecha corregida puede arreglar toda una rama.",
"Email Trevor":"Escribir a Trevor",

/* ---- family tree ---- */
"Start typing a name":"Empieza a escribir un nombre",
"Generations back":"Generaciones atrás",
"All":"Todas",
"Family tree. Drag to move; arrow keys move, plus and minus zoom.":"Árbol familiar. Arrastra para moverte; las flechas desplazan y más o menos acercan o alejan.",
"Zoom in":"Acercar", "Zoom out":"Alejar", "Fit all":"Ver todo", "Centre":"Centrar", "Center":"Centrar",
"Open page":"Abrir página",
"More parents ↑":"Más antepasados ↑",
"Half brother":"Medio hermano", "Half sister":"Media hermana",

/* ---- people directory ---- */
"Everyone in the tree":"Todas las personas del árbol",
"Name, place or year":"Nombre, lugar o año",
"Family":"Familia", "With records":"Con documentos", "Clear":"Borrar",
"All families":"Todas las familias",
"Jump to a last name":"Ir a un apellido",
"No one by that name or place matches these filters. Try clearing a filter.":"Nadie coincide con ese nombre o lugar y con estos filtros. Prueba quitando algún filtro.",

/* ---- families ---- */
"The families":"Las familias",
"Every one belongs here equally, so they are in alphabetical order. Where the records do not tell us something, we say so plainly.":
  "Todas pertenecen aquí por igual, por eso están en orden alfabético. Cuando los documentos no nos dicen algo, lo decimos con claridad.",
"From Holland in the 1600s, among New York's first settlers":"De Holanda en el siglo XVII, entre los primeros colonos de Nueva York",
"Colonial families of New England and New York, then Ohio":"Familias coloniales de Nueva Inglaterra y Nueva York, y luego de Ohio",
"From Prussia to Ohio in the 1880s":"De Prusia a Ohio en la década de 1880",
"From Germany in 1770, a boy of 16":"De Alemania en 1770, un muchacho de 16 años",
"Pennsylvania and Illinois to Kansas, then California":"De Pennsylvania e Illinois a Kansas, y luego a California",
"Maude's adoptive family, pioneers of Missouri":"La familia adoptiva de Maude, pioneros de Missouri",
"Georgia and Alabama to Arkansas, then California":"De Georgia y Alabama a Arkansas, y luego a California",
"From South Carolina to Mississippi":"De Carolina del Sur a Mississippi",
"From Scotland to Mississippi":"De Escocia a Mississippi",
"Mississippi, and a Civil War soldier's line":"Mississippi, y la línea de un soldado de la Guerra Civil",
"Mississippi, the “Uncle Jackie” family":"Mississippi, la familia del «tío Jackie»",
"From Georgia to Mississippi in 1811":"De Georgia a Mississippi en 1811",
"Guanajuato and the Texas border, still being traced":"Guanajuato y la frontera con Texas; todavía se está investigando",
"Guanajuato, San Luis Potosí, and the Texas border":"Guanajuato, San Luis Potosí y la frontera con Texas",
"From San Luis Potosí and Tula to the Texas border":"De San Luis Potosí y Tula a la frontera con Texas",
/* the same family lines as they read at the top of a family's page */
"From Prussia":"De Prusia", "From Holland":"De Holanda", "From England":"De Inglaterra",
"From Pennsylvania to Kansas":"De Pennsylvania a Kansas", "From Georgia to Arkansas":"De Georgia a Arkansas",
"Mississippi families":"Familias de Mississippi", "From Georgia to Mississippi":"De Georgia a Mississippi",
"Texas border country":"La frontera con Texas", "Still being traced":"Todavía se está investigando",
"From Scotland":"De Escocia", "From Germany, 1770":"De Alemania, 1770", "From Mexico":"De México", "Mexico and Texas":"México y Texas",
"Where they came from":"De dónde vinieron",
"Two generations before the crossing":"Dos generaciones antes de la travesía",
"How they got to America":"Cómo llegaron a América",
"Stories from this branch":"Historias de esta rama",
"An imagined landscape, not a real place or an old picture.":"Un paisaje imaginado, no un lugar real ni una imagen antigua.",
"People in this family":"Personas de esta familia",
"Photos of this family":"Fotos de esta familia",
"Records and historical documents":"Documentos históricos",
"Tap one to see the whole page and what it says.":"Toca uno para ver la página completa y lo que dice.",
"Watch":"Ver",
"Scenes made for this page":"Escenas creadas para esta página",
"Made for this page":"Hecha para esta página",
"On this page":"En esta página",

/* ---- a person's page ---- */
"What the records say":"Lo que dicen los documentos",
"Family line":"Línea familiar",
"Sources":"Fuentes",
"Not recorded":"Sin registrar",
"Living, so only the birth year is shown":"Persona viva: solo se muestra el año de nacimiento",
"Not yet verified. This comes from the family's own account, and no record has been checked for it.":
  "Aún sin verificar. Esto proviene del relato de la propia familia y no se ha comprobado con ningún documento.",
"A life, year by year":"Una vida, año por año",
"Pictures of their places":"Imágenes de sus lugares",
"Family places":"Lugares de la familia",
"Family portraits":"Retratos de la familia",
"Shared on Ancestry by other families. A sign-in or membership may be required.":"Compartidas en Ancestry por otras familias. Puede ser necesario iniciar sesión o tener una membresía.",
"Parents, then their parents, as far back as the tree goes.":"Los padres, luego sus padres, tan atrás como llega el árbol.",
"Brothers and sisters":"Hermanos y hermanas",
"Other children":"Otros hijos",
"Children":"Hijos",
"Father":"Padre", "Mother":"Madre", "Grandfather":"Abuelo", "Grandmother":"Abuela", "Wife":"Esposa", "Husband":"Esposo",
"Probable wife":"Esposa probable", "Probable husband":"Esposo probable",
"Probable grandfather":"Abuelo probable", "Probable grandmother":"Abuela probable", "Probable father":"Padre probable", "Probable mother":"Madre probable",
"Parents not recorded yet":"Padres aún sin registrar", "Father not recorded yet":"Padre aún sin registrar", "Mother not recorded yet":"Madre aún sin registrar",
"Rated probable":"Valorado como probable",
"Dates not recorded":"Fechas sin registrar", "Dates not settled":"Fechas sin determinar",
"Of New Netherland":"De Nueva Holanda",
"In France":"En Francia", "In Texas":"En Texas", "In Mexico":"En México", "In the United States":"En los Estados Unidos",
"Born in the 1750s":"Nació en la década de 1750",
"Early 1950s":"A principios de la década de 1950",
"Adoptive father of Maude (probable)":"Padre adoptivo de Maude (probable)",
"Adoptive mother of Maude (probable)":"Madre adoptiva de Maude (probable)",
"Adopted daughter of Isaac and Katie (probable)":"Hija adoptiva de Isaac y Katie (probable)",
"Confirmed":"Confirmado", "Probable":"Probable",

/* ---- records ---- */
"The records":"Los documentos",
"Search records":"Buscar documentos",
"Place, year, name or source":"Lugar, año, nombre o fuente",
"Lines that name relatives who may still be living have been left out of these pictures.":"En estas imágenes se omitieron las líneas que nombran a familiares que podrían estar vivos.",
"No matching records. Try clearing a filter.":"No hay documentos que coincidan. Prueba quitando algún filtro.",
"No records for these filters.":"No hay documentos para estos filtros.",
"What it says":"Lo que dice",
"What the record says":"Lo que dice el documento",
"Where it is kept":"Dónde se conserva",
"Printed line":"Línea impresa",
"Groom":"Novio", "Bride":"Novia", "Witnesses":"Testigos", "Source":"Fuente",
"Read what it says and where it is kept":"Leer lo que dice y dónde se conserva",
"Our own words. The page image is not copied here.":"Con nuestras palabras. La imagen de la página no se copia aquí.",
"The couple are not named here because they may be living.":"No se nombra aquí a la pareja porque podrían estar vivos.",
"1940 United States census":"Censo de los Estados Unidos de 1940",
"1950 United States census":"Censo de los Estados Unidos de 1950",
"World War II draft card":"Tarjeta de reclutamiento de la Segunda Guerra Mundial",
"World War I draft card":"Tarjeta de reclutamiento de la Primera Guerra Mundial",
"Newspaper obituary":"Obituario de periódico",
"Newspaper report":"Nota de periódico",
"Prussian marriage record":"Acta de matrimonio prusiana",
"Marriage index":"Índice de matrimonios", "Marriage indexes":"Índices de matrimonios", "Baptism index":"Índice de bautismos",
"Hamburg emigration list":"Lista de emigración de Hamburgo",
"Confederate muster card":"Ficha de alistamiento confederada",
"Union pension index card":"Ficha del índice de pensiones de la Unión",
"Church marriage entry":"Asiento matrimonial de la iglesia", "Church baptism entry":"Asiento de bautismo de la iglesia", "Church burial entry":"Asiento de entierro de la iglesia",
"Parish marriage":"Matrimonio parroquial",
"County history":"Historia del condado",

/* ---- films ---- */
"Family Films":"Películas de familia",
"Browse film maps":"Explorar los mapas de las películas",
"Read the records":"Leer los documentos",
"The Franc Line":"La línea Franc", "The Beck Line":"La línea Beck", "The Tovar Line":"La línea Tovar", "The Duarte Line":"La línea Duarte",
"The Tovar Road, an Animated Map":"El camino de los Tovar, un mapa animado",
"The names he remembered":"Los nombres que recordaba",
"Twice in his own hand":"Dos veces, de su puño y letra",
"One day in October":"Un día de octubre",
"Two wedding books":"Dos libros de bodas",
"The farm and the telephone":"La granja y el teléfono",
"One word on the census":"Una palabra en el censo",
"Three hundred dollars":"Trescientos dólares",
"A mare and a feather bed":"Una yegua y un colchón de plumas",
"Before the crossing":"Antes de la travesía",
"Phillip Beck - The Man Who Drew the Machines":"Phillip Beck: el hombre que dibujó las máquinas",
"Phillip Beck — The Man Who Drew the Machines":"Phillip Beck: el hombre que dibujó las máquinas",
"Gustav's crossing, 1881":"La travesía de Gustav, 1881",
"The Coppersmith":"El calderero",
"From a carpenter at":"De un carpintero en",
"in the Palatinate to the":"en el Palatinado hasta el barco",
"in 1770, then Lancaster County, Kentucky and Kansas. It includes the 1754 baptism that was missing from the earlier film.":
  "en 1770, y luego el condado de Lancaster, Kentucky y Kansas. Incluye el bautismo de 1754 que faltaba en la película anterior.",
"Gustav and Rosa Boeck":"Gustav y Rosa Boeck",
"leave Prussia and put down roots in Dennison, Ohio. See Konitz, where Gustav was born, their own signatures from 1879, and the Hamburg list of 1881.":
  "dejan Prusia y echan raíces en Dennison, Ohio. Conoce Konitz, donde nació Gustav, sus propias firmas de 1879 y la lista de Hamburgo de 1881.",
"From the mountains of":"De las montañas de",
"at the end of the Baja peninsula, up the long road north - José Ramón's story, told honestly, including what the records don't say.":
  "en el extremo de la península de Baja California, y por el largo camino hacia el norte: la historia de José Ramón, contada con franqueza, incluso lo que los documentos no dicen.",
"at the end of the Baja peninsula, up the long road north — José Ramón's story, told honestly, including what the records don't say.":
  "en el extremo de la península de Baja California, y por el largo camino hacia el norte: la historia de José Ramón, contada con franqueza, incluso lo que los documentos no dicen.",
"From the mission town of":"Del pueblo misional de",
"The family's road on one map: Guadalcázar and Tula in Mexico, Matamoros on the Rio Grande, the farms of":
  "El camino de la familia en un solo mapa: Guadalcázar y Tula en México, Matamoros a orillas del río Bravo, las granjas del",
"South Texas":"sur de Texas",
", then Lamesa and Peoria, Arizona. It also appears on the":", luego Lamesa y Peoria, Arizona. También aparece en la",
"Tovar branch page":"página de la rama Tovar",
"Remade in December 2026 to match the finished research. The voice is made by a computer, and the painted scenes are imagined.":
  "Rehecha en diciembre de 2026 para ajustarse a la investigación terminada. La voz la genera una computadora y las escenas pintadas son imaginadas.",
"Remastered December 2026 · additional research and score.":"Remasterizada en diciembre de 2026 · investigación adicional y banda sonora.",
"The remastered stream could not load. Playing the original edition.":"No se pudo cargar la versión remasterizada. Se reproduce la edición original.",
"Original edition (streaming is unavailable in this browser).":"Edición original (este navegador no admite la transmisión).",
"Watch the film":"Ver la película",
"Open page":"Abrir página",
"Download film":"Descargar la película", "Read his story":"Leer su historia", "Phillip's profile":"Perfil de Phillip", "View map":"Ver mapa",
"Transcript and sources":"Transcripción y fuentes", "Illustration · Synthetic narration":"Ilustración · Narración sintética",

/* ---- maps ---- */
"Places in the records":"Lugares en los documentos",
"Each map marks places named in one film. The points are approximate and the borders are modern. They do not trace an exact route.":
  "Cada mapa marca los lugares mencionados en una película. Los puntos son aproximados y las fronteras son actuales. No trazan una ruta exacta.",
"Choose a family story":"Elige una historia familiar",
"The illustrated Atlantic crossing":"La travesía del Atlántico, ilustrada",
"Each map marks places named in one film. The points are approximate and the borders are modern. The two route maps join their places in order; the curves are drawn for the picture and are not charted tracks.":
  "Cada mapa marca los lugares mencionados en una película. Los puntos son aproximados y las fronteras son actuales. Los dos mapas de ruta unen sus lugares en orden; las curvas están dibujadas para la imagen y no son rutas documentadas.",
"Coastlines, rivers and borders from":"Costas, ríos y fronteras de",
"Relief shading from open elevation tiles (SRTM, GMTED and ETOPO1, via":"Sombreado del relieve a partir de teselas de elevación abiertas (SRTM, GMTED y ETOPO1, mediante",
"Approximate places, modern boundaries. Pins mark the named town or the middle of the named county.":"Lugares aproximados, límites actuales. Los marcadores señalan el pueblo mencionado o el centro del condado mencionado.",
"Approximate places, modern boundaries. Outlined counties are drawn from modern county lines. Pins mark the named town or the middle of the named county.":"Lugares aproximados, límites actuales. Los condados resaltados se dibujan con los límites actuales. Los marcadores señalan el pueblo mencionado o el centro del condado mencionado.",
"Places in order of the story, modern coastlines. The curves join the places and are drawn for the picture; they are not charted tracks.":"Lugares en el orden del relato, con costas actuales. Las curvas unen los lugares y están dibujadas para la imagen; no son rutas documentadas.",
"Full-size map":"Mapa a tamaño completo",
"Watch the crossing film":"Ver la película de la travesía",
"See the Tovar road film":"Ver la película del camino de los Tovar",
"Map outlines from":"Contornos de los mapas de",
"Browse by year":"Explorar por año",
"All records":"Todos los documentos",

/* ---- pictures ---- */
"All pictures":"Todas las imágenes",
"Old pictures and maps":"Imágenes antiguas y mapas",
"Records and documents":"Documentos",
"Which pictures to show":"Qué imágenes mostrar",
"Jump to a family":"Ir a una familia",
"More photographs in family albums":"Más fotografías en álbumes familiares",
"Other places and times":"Otros lugares y épocas",
"Picture viewer":"Visor de imágenes",

/* ---- the story chapters ---- */
"Our Story":"Nuestra historia",
"How many families became one":"Cómo muchas familias se hicieron una",
"The Crossing, 1881":"La travesía, 1881",
"Gustav Boeck leaves Hamburg for New York":"Gustav Boeck sale de Hamburgo rumbo a Nueva York",
"The Old Country":"El viejo país",
"The Prussian towns Gustav and Rosa came from":"Los pueblos de Prusia de donde vinieron Gustav y Rosa",
"Ohio & California":"Ohio y California",
"Where the family put down roots":"Donde la familia echó raíces",
"Even Earlier":"Aún más atrás",
"New Amsterdam, and a boy of 16 in 1770":"Nueva Ámsterdam, y un muchacho de 16 años en 1770",
"Parts of the story":"Partes de la historia",
"The Beck crossing, 1881":"La travesía de los Beck, 1881",
"Prussia · Confirmed":"Prusia · Confirmado", "Scotland · Probable":"Escocia · Probable", "Ohio · Confirmed":"Ohio · Confirmado", "California · Confirmed":"California · Confirmado",
"The way he went":"El camino que siguió",
"Leaving Hamburg":"Saliendo de Hamburgo",
"Waiting at the Hamburg docks":"Esperando en los muelles de Hamburgo",
"Up the gangway":"Por la pasarela",
"By way of Scotland":"Por la vía de Escocia",
"Life on board, in steerage":"La vida a bordo, en tercera clase",
"Arriving at Castle Garden":"Llegada a Castle Garden",
"The Hamburg-America Line":"La línea Hamburgo-América",
"Over the North Sea":"Cruzando el mar del Norte",
"Prussia on the map":"Prusia en el mapa",
"Farming in the old country":"La agricultura en el viejo país",
"Dennison, Ohio":"Dennison, Ohio", "Elyria, Ohio":"Elyria, Ohio",
"An earlier arrival, 1770":"Una llegada anterior, 1770",
"The ships of the 1700s":"Los barcos del siglo XVIII",
"The Dutch line, the 1600s":"La línea holandesa, siglo XVII",

/* ---- timeline ---- */
"Our family's story, year by year.":"La historia de nuestra familia, año por año.",
"Explore by place":"Explorar por lugar",
"View the original papers":"Ver los papeles originales",
"Explore records by year and family":"Explorar documentos por año y familia",
"Century":"Siglo",
"All years":"Todos los años",
"See the picture":"Ver la imagen",
"The Ryersons reach New Netherland from Amsterdam.":"Los Ryerson llegan a Nueva Holanda desde Ámsterdam.",
"Valentin Franc lands in Philadelphia aboard the Sally, age 16.":"Valentin Franc desembarca en Filadelfia a bordo del Sally, a los 16 años.",
"Gustav Boeck, born at Konitz in West Prussia on September 17, is baptized on October 2.":"Gustav Boeck, nacido en Konitz, en Prusia Occidental, el 17 de septiembre, es bautizado el 2 de octubre.",
"Gustav Boeck and Rosa Mittelstaedt marry in Schneidemühl.":"Gustav Boeck y Rosa Mittelstaedt se casan en Schneidemühl.",
"Gustav leaves Hamburg on the steamer Prague, probably, bound for New York by way of Scotland.":"Gustav sale de Hamburgo en el vapor Prague, probablemente, rumbo a Nueva York por la vía de Escocia.",
"Gustav reaches New York, where new arrivals came through Castle Garden. In America the family name is later written Beck.":"Gustav llega a Nueva York, donde los recién llegados pasaban por Castle Garden. En América el apellido se escribe después Beck.",
"Charles Beck is born in Dennison, Ohio.":"Nace Charles Beck en Dennison, Ohio.",
"John Edgar Brown is born in Emporia, Kansas, in the Brown line.":"Nace John Edgar Brown en Emporia, Kansas, en la línea Brown.",
"Ruby McClain is born in Benton County, Arkansas, in the McClain line.":"Nace Ruby McClain en el condado de Benton, Arkansas, en la línea McClain.",
"Phillip Beck is born in Elyria, Ohio.":"Nace Phillip Beck en Elyria, Ohio.",
"Helen Beck is born in Dinuba, California.":"Nace Helen Beck en Dinuba, California.",
"Phillip Beck serves in the United States Air Force - as the family remembers it; the exact years are not yet known.":"Phillip Beck sirve en la Fuerza Aérea de los Estados Unidos, según lo recuerda la familia; todavía no se conocen los años exactos.",
"Phillip Beck serves in the United States Air Force — as the family remembers it; the exact years are not yet known.":"Phillip Beck sirve en la Fuerza Aérea de los Estados Unidos, según lo recuerda la familia; todavía no se conocen los años exactos.",
"Apollo Beck is born - the newest generation of the Beck and Duarte lines.":"Nace Apollo Beck, la generación más nueva de las líneas Beck y Duarte.",
"Apollo Beck is born — the newest generation of the Beck and Duarte lines.":"Nace Apollo Beck, la generación más nueva de las líneas Beck y Duarte.",
"Rocco Beck is born - another new leaf on the Beck and Duarte lines.":"Nace Rocco Beck, otra hoja nueva en las líneas Beck y Duarte.",
"Rocco Beck is born — another new leaf on the Beck and Duarte lines.":"Nace Rocco Beck, otra hoja nueva en las líneas Beck y Duarte.",

/* ---- threads drawing ---- */
"Each thread is a family. Threads meet where a couple from two families had their first child in the tree. A dotted thread is the time before a family's first dated birth.":
  "Cada hilo es una familia. Los hilos se encuentran donde una pareja de dos familias tuvo a su primer hijo o hija en el árbol. Un hilo punteado es el tiempo anterior al primer nacimiento con fecha de una familia.",

/* ---- picture viewer ---- */
"Close":"Cerrar", "Previous":"Anterior", "Next":"Siguiente", "Read it in the story":"Leerlo en la historia",
"Handwritten lines from the":"Líneas manuscritas del"
};

/* Used only inside the main menu, where the labels have to stay short enough for a phone's bottom bar. */
var NAV = { "Tree":"Árbol", "People":"Personas", "Families":"Familias", "Story":"Historia", "Records":"Archivo", "Films":"Películas", "Pictures":"Fotos", "Timeline":"Cronología" };
/* Used only for the labels of the Born / Died lines on a person's page. */
var LABEL = { "Born":"Nacimiento", "Died":"Fallecimiento", "Baptized":"Bautismo", "Family":"Familia" };

var MONTH = { January:"enero", February:"febrero", March:"marzo", April:"abril", May:"mayo", June:"junio", July:"julio", August:"agosto",
  September:"septiembre", October:"octubre", November:"noviembre", December:"diciembre" };
var MON = "(January|February|March|April|May|June|July|August|September|October|November|December)";
var PREP = { "in":"en", "near":"cerca de", "at":"en", "on":"en" };
var PAREN = {
  "the year is probable":"el año es probable", "from a family tree":"de un árbol genealógico", "tradition":"según la tradición", "probable":"probable",
  "the book also says 1775/6":"el libro también indica 1775/6"
};
var ROLE = { father:"padre", mother:"madre", grandfather:"abuelo", grandmother:"abuela", wife:"esposa", husband:"esposo" };
var KIND = { Narrated:"narrada", Music:"música", "Animated map":"mapa animado", "Animated illustration":"ilustración animada", Animation:"animación", "Full HD":"Full HD", "View map":"Ver mapa" };

function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
function roman(n){ var r = "", v = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
  v.forEach(function(p){ while(n >= p[0]){ r += p[1]; n -= p[0]; } }); return r; }
/* "Ana, Luis and 2 more" -> "Ana, Luis y 2 más"; "Pedro and Isabel" -> "Pedro e Isabel" */
function names(s){
  var more = s.match(/^(.*) and (\d+) more$/);
  if(more) return more[1] + " y " + more[2] + " más";
  var i = s.lastIndexOf(" and ");
  if(i < 0) return s;
  var last = s.slice(i + 5);
  return s.slice(0, i) + (/^(i|hi(?!e))/i.test(last) ? " e " : " y ") + last;
}
/* "Beck / Boeck", "McInnis & McIntosh", "Childs": a family name, not a sentence like "The first line" */
var NOT_NAMES = /^(?:The|A|An|Our|Each|Every|This|That|First|Second|Third|Last|Next|Top|Bottom|Same|Printed|Family|Whole|Old|New|Their|His|Her)$/;
function isFamilyName(s){
  return s.length <= 40 && /^[A-Z][\w'.-]*(?: ?[\/&] ?[A-Z][\w'.-]*| [A-Z][\w'.-]*)*$/.test(s) && !NOT_NAMES.test(s.split(" ")[0]);
}
function lookup(s){ return Object.prototype.hasOwnProperty.call(EXACT, s) ? EXACT[s] : null; }
function plain(s){ var t = lookup(s); return t == null ? s : t; }

/* ---- dates: "March 5, 1883, in Dennison, Ohio" -> "5 de marzo de 1883, en Dennison, Ohio" ---- */
var DATE_WORDS = new RegExp("\\b(?:Born|Died|died|Baptized|Married|Named in|Probably|Shortly before|About|about|Before|before|After|after|Between|between|by|and|or|the|year|marriage)\\b|" + MON + "|\\d{1,4}|[\\s,\\u2013\\u2014/-]", "g");
function dateish(s){
  var tail = "", head = s, m;
  if((m = s.match(/^(.*?), (in|near|at|on) (.+)$/))){ head = m[1]; tail = ", " + PREP[m[2]] + " " + m[3]; }
  else if((m = s.match(/^(.*?), (?:at|near|on) (.+)$/))){ head = m[1]; }
  var note = "";
  head = head.replace(/\s*\(([^)]*)\)$/, function(_, p){ note = " (" + paren(p) + ")"; return ""; });
  if(!/\d{4}|1[5-9]\d0s/.test(head) || head.replace(DATE_WORDS, "").trim() !== "") return null;
  var out = head.replace(new RegExp(MON + " (\\d{1,2}), about (\\d{4})", "g"), function(_, mo, d, y){ return "el " + d + " de " + MONTH[mo] + ", hacia " + y; })
    .replace(new RegExp(MON + " (\\d{1,2}), (\\d{4})", "g"), function(_, mo, d, y){ return "el " + d + " de " + MONTH[mo] + " de " + y; })
    .replace(new RegExp(MON + " (\\d{4})", "g"), function(_, mo, y){ return MONTH[mo] + " de " + y; });
  out = out.replace(/Before the (\d{4}) marriage/, "antes del matrimonio de $1")
    .replace(/Shortly before/g, "poco antes de").replace(/\bby el\b/g, "a más tardar el").replace(/\bby\b/g, "a más tardar en")
    .replace(/Probably/g, "probablemente").replace(/Between|between/g, "entre").replace(/, and /g, " y ").replace(/\band\b/g, "y").replace(/\bor\b/g, "o")
    .replace(/About|about/g, "hacia").replace(/Before|before/g, "antes de").replace(/After|after/g, "después de")
    .replace(/\bde el\b/g, "del")
    .replace(/Born/g, "Nació").replace(/Died|died/g, "Murió").replace(/Baptized/g, "Bautismo").replace(/Married/g, "Se casó").replace(/Named in/g, "Mención en");
  out = out.replace(/\b(Nació|Murió|Se casó|Bautismo|Mención) (?=\d{4}|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) de)/g, "$1 en ")
    .replace(/\b(Nació|Murió) (?=el \d)/g, "$1 ");
  out = out.replace(/Murió/g, function(w, i){ return i > 0 ? "murió" : w; });
  if(/^el \d/.test(out) && !/[A-Za-z]/.test(head.replace(DATE_WORDS, ""))) out = out.replace(/^el /, "");
  out = out.replace(/\s+/g, " ").trim();
  var res = (/^(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) de /.test(out) ? out : cap(out)) + note + tail;
  return res === s ? null : res;
}
function paren(p){
  if(PAREN[p]) return PAREN[p];
  var m = p.match(/^possibly (.+)$/); if(m) return "posiblemente " + (dateish(m[1]) || m[1]).toLowerCase();
  m = p.match(/^the book also says (.+)$/); if(m) return "el libro también indica " + m[1];
  return p;
}

/* ---- sentence shapes with a name or number inside ---- */
var PATTERNS = [
  [/^(Father|Mother) of (.+)$/, function(m){ return (m[1] === "Father" ? "Padre" : "Madre") + " de " + names(m[2]); }],
  [/^(Son|Daughter) of (.+)$/, function(m){ return (m[1] === "Son" ? "Hijo" : "Hija") + " de " + names(m[2]); }],
  [/^Probable (father|mother) of (.+)$/, function(m){ return cap(ROLE[m[1]]) + " probable de " + m[2]; }],
  [/^Adoptive (father|mother) of (.+?) \(probable\)$/, function(m){ return cap(ROLE[m[1]]) + (m[1] === "mother" ? " adoptiva" : " adoptivo") + " de " + m[2] + " (probable)"; }],
  [/^Adopted (daughter|son) of (.+?) \(probable\)$/, function(m){ return (m[1] === "son" ? "Hijo adoptivo" : "Hija adoptiva") + " de " + names(m[2]) + " (probable)"; }],
  [/^Married to (.+)$/, function(m){ return "Cónyuge de " + m[1]; }],
  [/^Children with (.+)$/, function(m){ return "Hijos con " + m[1]; }],
  [/^Full name: (.+)$/, function(m){ return "Nombre completo: " + m[1]; }],
  [/^See (.+) in the family tree$/, function(m){ return "Ver a " + m[1] + " en el árbol familiar"; }],
  [/^(.+) in the old records$/, function(m){ return m[1] + " en los documentos antiguos"; }],
  [/^Everyone behind (.+)$/, function(m){ return "Toda la ascendencia de " + m[1]; }],
  [/^Next: (.+)$/, function(m){ return "Siguiente: " + plain(m[1]); }],
  [/^Watch (.+)$/, function(m){ return "Ver «" + plain(m[1]) + "»"; }],
  [/^Go to the (.+) family page$/, function(m){ return "Ir a la página de la familia " + m[1]; }],
  [/^Centred on (.+?)\. Tap anyone to move the tree to them\.$/, function(m){ return "Centrado en " + m[1] + ". Toca a cualquier persona para mover el árbol hacia ella."; }],
  [/^(.+), open their page$/, function(m){ return m[1] + ", abrir su página"; }],
  [/^(.+), the original page$/, function(m){ return m[1] + ", la página original"; }],
  [/^Open full map of (.+)$/, function(m){ return "Abrir el mapa completo de " + m[1]; }],
  [/^Picture (\d+) of (\d+)$/, function(m){ return "Imagen " + m[1] + " de " + m[2]; }],
  [/^(\d+) (person|people)$/, function(m){ return m[1] + (m[1] === "1" ? " persona" : " personas"); }],
  [/^(\d+) records?( and films)?$/, function(m){ return m[1] + (m[1] === "1" ? " documento" : " documentos") + (m[2] ? " y películas" : ""); }],
  [/^(\d+) of (\d+) records$/, function(m){ return m[1] + " de " + m[2] + " documentos"; }],
  [/^(.+) family$/, function(m){ return isFamilyName(m[1]) ? "Familia " + m[1] : null; }],
  [/^Shared on FamilySearch by (.+?)\.$/, function(m){ return "Compartida en FamilySearch por " + m[1] + "."; }],
  [/^(.+?) story$/, function(m){ return isFamilyName(m[1]) ? "Historia de " + m[1] : null; }],
  [/^(.+?) line( \(by marriage\))?$/, function(m){ return isFamilyName(m[1]) ? "Línea " + m[1] + (m[2] ? " (por matrimonio)" : "") : null; }],
  [/^(.+) · Probable link$/, function(m){ return (tr(m[1]) || m[1]) + " · Vínculo probable"; }],
  [/^(\d+:\d\d)(\s*[,·] .+)$/, function(m){
    var kinds = /Narrated|Music|Animated map|Animated illustration|Animation|Full HD|View map/g;
    if(m[2].replace(kinds, "").replace(/[,·\s]/g, "") !== "") return null;
    return m[1] + m[2].replace(kinds, function(k){ return KIND[k]; }); }],
  [/^(1[5-9]|20)00s$/, function(m){ return "Siglo " + roman(+m[1] + 1); }],
  [/^(1[5-9]\d0|20[0-2]0)s$/, function(m){ return "Década de " + m[1]; }],
  [/^See (the page|the whole sheet|the card|the record|it) (?:at|on) (.+?)(?: \((.+)\))?$/, function(m){
    var what = { "the page":"la página", "the whole sheet":"la hoja completa", "the card":"la tarjeta", "the record":"el documento", "it":"el documento" }[m[1]];
    var acct = { "account needed":"se necesita cuenta", "account may be needed":"puede necesitar cuenta", "free account":"cuenta gratuita" }[m[3]];
    return "Ver " + what + " en " + m[2] + (m[3] ? " (" + (acct || m[3]) + ")" : ""); }],
  [/^(Born|Baptized|Died(?: by then| after this year)?)(?: in (.+))?$/, function(m){
    var v = { "Born":"Nació", "Baptized":"Bautismo", "Died":"Murió", "Died by then":"Había fallecido para entonces", "Died after this year":"Murió después de este año" }[m[1]];
    return v + (m[2] ? " en " + m[2] : ""); }],
  [/^(.+) is (born|baptized)$/, function(m){ return m[2] === "born" ? "Nace " + m[1] : "Bautismo de " + m[1]; }]
];

/* Caption under the threads drawing and the line that names a couple. */
function threadText(s){
  var m = s.match(/^(.*?)\.(?: First dated birth: (\d{4})\.)?(?: Met the (.+?) thread through (.+?) and (.+?)\.)?$/);
  if(!m) return null;
  var sub = lookup(m[1].replace(/^\s+/, ""));
  if(sub == null) return null;
  return " " + sub + "." + (m[2] ? " Primer nacimiento con fecha: " + m[2] + "." : "") + (m[3] ? " Se unió al hilo de " + m[3] + " por medio de " + m[4] + (/^(i|hi(?!e))/i.test(m[5]) ? " e " : " y ") + m[5] + "." : "");
}
function knotText(s){
  var m = s.match(/^ joined the (.+) and (.+) threads\. Their first child in the tree was born in (\d{4})\.$/);
  return m ? " unieron los hilos de " + m[1] + " y " + m[2] + ". Su primer hijo o hija en el árbol nació en " + m[3] + "." : null;
}

/* Main entry: returns the Spanish text, or null when there is nothing to change.
   el is the element that holds the text (or the element that has the attribute). */
function tr(core, el){
  var key = core.replace(/[\u2018\u2019]/g, "'");
  var t, inNav = el && el.closest && el.closest(".mainnav");
  if(inNav && NAV[key]) return NAV[key];
  if(el && el.tagName === "DT" && LABEL[key]) return LABEL[key];
  if((t = lookup(key)) != null) return t;
  if(key.length > 220 || !/[A-Za-z]/.test(key)) return null;
  if(el && el.tagName === "OPTION"){            /* the tree's name list: "Name (dates)" */
    var o2 = key.match(/^(.*) \(([^()]+)\)$/), inner = o2 && tr(o2[2], null);
    if(inner != null) return o2[1] + " (" + inner + ")";
  }
  if(el && el.closest){
    if(el.closest(".tcaption")){
      if(el.tagName === "STRONG") return key.indexOf(" and ") > 0 ? names(key) : null;
      if((t = threadText(core)) != null || (t = knotText(core)) != null) return t;
    }
    if(el.classList && el.classList.contains("knot")){ var k = key.match(/^(.+) and (.+), (\d{4})$/); if(k) return names(k[1] + " and " + k[2]) + ", " + k[3]; }
    if(el.tagName === "OPTION" && /^.+ \u2014 .+$/.test(key)){ var o = key.split(" \u2014 "); if((t = lookup(o[1])) != null) return o[0] + " \u2014 " + t; }
  }
  if((t = dateish(key)) != null) return t;
  for(var i = 0; i < PATTERNS.length; i++){
    var m = PATTERNS[i][0].exec(key);
    if(m){ t = PATTERNS[i][1](m, el); if(t != null) return t; }
  }
  /* "In Konitz, West Prussia" is only a place when it stands alone in a date line */
  if(el && (el.tagName === "DD" || (el.classList && el.classList.contains("pdates"))) && (m = key.match(/^In ([A-Z][^.]{0,70})$/))) return "En " + m[1];
  return null;
}

var CODE = "es";
window.FT_I18N = window.FT_I18N || {};
window.FT_I18N[CODE] = {
  tr: tr,
  titleSuffix: "Nuestro Árbol Familiar",
  button: { code:"ES", label:"Cambiar a inglés (English)", title:"Cambiar a inglés (English)" },
  note: "Los menús, los títulos y las fechas están en español. Las historias, las citas de archivo y las descripciones de las imágenes se conservan en inglés, tal como están escritas en los documentos."
};
})();
