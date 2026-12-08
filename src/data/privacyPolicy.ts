export type PrivacyTextLink = {
  readonly label: string;
  readonly href: string;
};

export type PrivacyParagraph = string | readonly (string | PrivacyTextLink)[];

export type PrivacySection = {
  readonly id: string;
  readonly title: string;
  readonly paragraphs: readonly PrivacyParagraph[];
};

export type PrivacyPolicyLocaleCopy = {
  readonly title: string;
  readonly updated: string;
  readonly intro: string;
  readonly sections: readonly PrivacySection[];
  readonly resources: string;
  readonly contact: string;
  readonly contactText: string;
  readonly contactLink: string;
};

export const privacyPolicy: Record<"en" | "es", PrivacyPolicyLocaleCopy> = {
  en: {
    title: "Privacy Policy", updated: "Last updated: December 9, 2026",
    intro: "This policy describes how RandomTopics handles information when you browse, use a generator or choose speech practice. Ordinary topic generation does not require an account. Speech practice has separate account and content storage described below.",
    sections: [
      { id: "practice", title: "Speech accounts and saved practice", paragraphs: [
        "When you choose speech coaching, the service creates or restores a guest account and a browser sign-in session. If email recovery is available and you choose it, we process your email and verification request so you can recover that account. A guest session can become unrecoverable if you clear browser storage before linking and verifying an email.",
        "Saved practice can include the topic, transcript, feedback, duration, practice purpose, previous-attempt link and usage status. Supabase supplies authentication and private database storage. Allowance and subscription records can include payment-provider identifiers and status. We do not publish your practice as a public topic."
      ] },
      { id: "audio", title: "Recording, transcription and feedback", paragraphs: [
        "Microphone access begins when you choose to record. The recording stays in browser memory until you submit it. Submission sends audio through our server to OpenRouter and the selected model provider for transcription. Feedback uses the topic and transcript you review; comparisons also use the earlier attempt.",
        "Our application does not store the raw audio as a saved recording. That does not promise zero retention by providers: their processing and retention policies also apply. Avoid including sensitive information or other people's personal information in a recording. AI transcription and feedback can be wrong; review the words before relying on the feedback."
      ] },
      { id: "deletion", title: "History, deletion and service records", paragraphs: [
        "You can delete a saved practice from its history controls. This removes its transcript and feedback and replaces its topic in the active practice record. Minimal attempt, allowance and usage records remain so deleting content does not reset usage limits. A practice still processing cannot be deleted until processing has finished or failed.",
        "Saved practice remains available until you delete it or request deletion; it is not automatically deleted when you close the page. Service backups may retain earlier copies temporarily. Contact us for account deletion or access/correction requests. Vercel hosts the application, and a keyed hash of the network address is used to help limit abuse and excessive AI usage."
      ] },
      { id: "browser", title: "Browser storage and sharing", paragraphs: [
        "Generators use local or session storage for saved topics, recent results, filters and non-repeating rounds. Some tools store coarse usage times and completion markers to recognize a return within up to 30 days. These markers do not provide cross-device identity. Clearing browser storage removes them and may also remove a guest sign-in session.",
        "A saved speech record is server-side content, unlike a local generator round. If you choose Copy, Share or download, the selected material may leave this site through your clipboard, a share link or the destination you choose. Do not share a link or copied content containing information you want to keep private."
      ] },
      { id: "analytics", title: "Usage analytics", paragraphs: [
        "Public pages use Google Analytics and an additional usage script served from analytics.flashcardmaker.me. Usage information can include page views, interaction events, browser/device information, approximate location and session identifiers. Requests also disclose connection information to the receiving service. Cookies or other browser identifiers are not the same as completely anonymous information.",
        "Our custom speech events describe actions and status, not your audio, transcript or email. Our custom GA page events omit query strings. We do not claim that these limits prevent every form of processing by third-party analytics services. Browser cookie controls and Google's privacy controls provide additional choices."
      ] },
      { id: "replay", title: "Optional Microsoft Clarity replay", paragraphs: [
        "On the English speech page, adults can choose to allow a reconstruction of page interactions such as clicks and scrolling. Replay stays off until you confirm you are at least 18 and allow it. It is not microphone audio or a recording of other applications. Speech text, feedback and email fields are masked; replay tags do not contain speech content or account identifiers.",
        "Replay is not loaded on student pages, account pages or internal reports. Use “Session replay · Change” on the speech page to withdraw permission; practice remains available. Clarity analytics storage is allowed only after this choice, while its advertising storage remains denied. This control applies to Clarity replay, not to every analytics or advertising service on the site."
      ] },
      { id: "ads", title: "Advertising and optional payments", paragraphs: [
        "Selected public content pages display Google AdSense advertisements. Google and its partners use advertising cookies and similar identifiers (for example Google’s IDE, __gads, __gpi and NID cookies) to show ads, limit how often you see them, measure their performance and, where your choices allow it, personalize them based on your activity. Personalization depends on where you are: in the European Economic Area, the United Kingdom and Switzerland, Google’s certified consent message asks first, and if you do not agree you receive non-personalized or limited ads. In US states with privacy laws, choosing “Do not sell or share my personal information” in that message, or sending a Global Privacy Control signal from your browser, stops advertising on this site for your visit. Pages made for children or classrooms never show personalized ads (they currently show no ads). Non-personalized ads still use cookies for frequency capping and aggregated reporting. To change your choice, use “Advertising privacy choices” where it appears, turn off personalized ads in Google My Ad Center (myadcenter.google.com), or block or delete cookies in your browser. Learn more at policies.google.com/technologies/partner-sites. This advertising control does not change the separate analytics or optional replay controls.",
        "Optional paid speech features use Stripe when enabled. Stripe processes payment details; our application receives identifiers and payment or subscription status rather than your full card details. A helpfulness response or expression of interest in a paid feature is not a purchase."
      ] },
      { id: "mediavine", title: "Mediavine Programmatic Advertising", paragraphs: [
        "This website works with Mediavine to manage third-party interest-based and programmatic advertising appearing on the site. Mediavine serves content and advertisements when you visit RandomTopics, which may use first-party and third-party cookies, pixels, web beacons, tags, and similar technologies to serve, personalize, cap, and measure advertisements. These technologies may collect non-directly identifying technical and browsing information, including your IP address, operating system type and version, device type, web browser type, website language, referring URLs, approximate geolocation, and browsing or ad-interaction behavior across websites.",
        [
          "Mediavine and its advertising partners (Mediavine Partners) may also combine this technical and cookie-based data with information independently collected from other sources, such as advertising IDs or pixels, to create audience segments and deliver interest-based advertising across devices, browsers, and apps. For specific data collection practices and a full list of Mediavine Partners, please visit ",
          { label: "Mediavine Ad Partners (https://www.mediavine.com/ad-partners/)", href: "https://www.mediavine.com/ad-partners/" },
          "."
        ],
        [
          "You can manage or block cookies in your browser settings, though rejecting cookies does not remove advertisements from this site—you will still see non-personalized ads. To learn more about interest-based advertising or to opt out of tailored ads from participating companies, use the industry opt-out tools provided by the ",
          { label: "Network Advertising Initiative (NAI)", href: "https://optout.networkadvertising.org/" },
          ", the ",
          { label: "Digital Advertising Alliance (DAA)", href: "https://optout.aboutads.info/" },
          ", and the ",
          { label: "European Interactive Digital Advertising Alliance (EDAA)", href: "https://www.youronlinechoices.eu/" },
          ". On mobile devices, you can also use your operating system's advertising privacy controls to limit ad tracking."
        ],
        "If you are located in the European Economic Area (EEA), the United Kingdom, or Switzerland, you have rights under the GDPR and UK GDPR regarding personal data processed for programmatic advertising, including the right to grant or withdraw consent, access, correct, delete, restrict, or object to processing, and adjust your choices through the site's consent controls. If you are a California resident (or resident of another US state with applicable privacy laws), you have rights under the CCPA and CPRA to know what personal information is collected or shared, request access to or deletion of your data, and opt out of the sale or sharing of personal information for cross-context behavioral advertising—including through the site's privacy choices link or by sending a Global Privacy Control (GPC) browser signal—without discrimination."
      ] },
      { id: "choices", title: "Your choices and questions", paragraphs: [
        "You can browse and generate topics without using the microphone, a speech account or paid features. You can clear browser storage, use the history deletion controls and change the optional replay choice. Clearing browser storage does not itself delete a server-side practice record or cancel a subscription.",
        "Depending on your location, you may have rights relating to access, correction, deletion or objection to the processing of personal information. Contact us with the request and enough information to identify the relevant account or record; do not email passwords or full payment details. This page does not promise a particular provider retention period or certify that all processing is anonymous."
      ] },
      { id: "children", title: "Children and sensitive information", paragraphs: [
        "The topic tools serve a general audience and may be used in classrooms. Children under 13 should not use recording, account or payment features. Adults should review a prompt's subject and depth for their group. If you believe a child has supplied personal information through these features, contact us so we can investigate and address it."
      ] }
    ],
    resources: "Service privacy information", contact: "Contact and updates", contactText: "For privacy questions or data requests, contact us at the address below. Changes to this policy appear here with an updated date.", contactLink: "Contact page"
  },
  es: {
    title: "Política de privacidad", updated: "Última actualización: 9 de diciembre de 2026",
    intro: "Esta política explica cómo RandomTopics trata la información cuando navegas, utilizas un generador o eliges practicar un discurso. Generar temas no requiere una cuenta. La práctica oral utiliza cuentas y almacenamiento de contenido, como se describe a continuación.",
    sections: [
      { id: "practice", title: "Cuentas y prácticas guardadas", paragraphs: [
        "Cuando eliges la práctica oral con comentarios, el servicio crea o recupera una cuenta de invitado y una sesión de acceso en el navegador. Si la recuperación por correo está disponible y decides usarla, tratamos tu dirección y la solicitud de verificación para que puedas recuperar la cuenta. Una sesión de invitado puede resultar irrecuperable si borras los datos del navegador antes de vincular y verificar un correo.",
        "Una práctica guardada puede incluir el tema, la transcripción, los comentarios, la duración, el objetivo, la referencia al intento anterior y el estado de uso. Supabase proporciona autenticación y almacenamiento privado. Los registros de límites y suscripciones pueden incluir identificadores y estados del proveedor de pagos. No publicamos tu práctica como tema público."
      ] },
      { id: "audio", title: "Grabación, transcripción y comentarios", paragraphs: [
        "El acceso al micrófono comienza cuando decides grabar. El audio permanece en la memoria del navegador hasta que lo envías. Al enviarlo, pasa por nuestro servidor a OpenRouter y al proveedor del modelo seleccionado para su transcripción. Los comentarios utilizan el tema y la transcripción que revisas; las comparaciones también utilizan el intento anterior.",
        "Nuestra aplicación no conserva el audio original como grabación guardada. Esto no garantiza que los proveedores no lo retengan: también se aplican sus políticas de tratamiento y conservación. Evita incluir información sensible o datos personales de otras personas. La transcripción y los comentarios de IA pueden contener errores; revisa las palabras antes de confiar en los comentarios."
      ] },
      { id: "deletion", title: "Historial, eliminación y registros del servicio", paragraphs: [
        "Puedes eliminar una práctica desde los controles del historial. Esto borra su transcripción y comentarios y sustituye el tema en el registro activo. Se conservan registros mínimos del intento, los límites y el uso para que borrar contenido no restablezca el cupo. No se puede eliminar una práctica mientras está procesándose; debe terminar o fallar primero.",
        "Las prácticas permanecen guardadas hasta que las eliminas o solicitas su eliminación; cerrar la página no las borra. Las copias de seguridad pueden conservar versiones anteriores temporalmente. Contáctanos para solicitar la eliminación de la cuenta, el acceso o la corrección de datos. Vercel aloja la aplicación y se utiliza un hash con clave de la dirección de red para limitar abusos y uso excesivo de IA."
      ] },
      { id: "browser", title: "Almacenamiento del navegador y contenido compartido", paragraphs: [
        "Los generadores usan almacenamiento local o de sesión para temas guardados, resultados recientes, filtros y rondas sin repeticiones. Algunas herramientas guardan momentos aproximados de uso y marcadores de finalización para reconocer una vuelta durante un máximo de 30 días. Estos marcadores no identifican a una persona entre dispositivos. Borrar el almacenamiento los elimina y también puede borrar la sesión de invitado.",
        "Una práctica oral guardada es contenido del servidor, a diferencia de una ronda local del generador. Si eliges Copiar, Compartir o descargar, el material seleccionado puede salir del sitio mediante el portapapeles, un enlace o el destino que elijas. No compartas enlaces ni contenido que incluyan información que quieras mantener privada."
      ] },
      { id: "analytics", title: "Estadísticas de uso", paragraphs: [
        "Las páginas públicas utilizan Google Analytics y otro script de estadísticas servido desde analytics.flashcardmaker.me. La información de uso puede incluir visitas, eventos de interacción, datos del navegador y dispositivo, ubicación aproximada e identificadores de sesión. Las solicitudes también revelan datos de conexión al servicio receptor. Las cookies y otros identificadores del navegador no equivalen a información completamente anónima.",
        "Nuestros eventos personalizados de práctica oral describen acciones y estados, no tu audio, transcripción ni correo. Nuestros eventos de página de GA omiten los parámetros de consulta de la URL. Estos límites no impiden necesariamente todos los tratamientos realizados por servicios externos. Los controles de cookies del navegador y los controles de privacidad de Google ofrecen opciones adicionales."
      ] },
      { id: "replay", title: "Reproducción opcional con Microsoft Clarity", paragraphs: [
        "En la página de práctica oral en inglés, las personas adultas pueden permitir una reconstrucción de interacciones, como clics y desplazamientos. Permanece desactivada hasta que confirmas tener al menos 18 años y la autorizas. No es una grabación del micrófono ni de otras aplicaciones. El texto del discurso, los comentarios y los campos de correo se enmascaran; las etiquetas de reproducción no contienen el discurso ni identificadores de cuenta.",
        "No se carga en páginas para estudiantes, páginas de cuenta ni informes internos. Usa “Session replay · Change” en la página de práctica oral para retirar el permiso; puedes seguir practicando. Clarity permite almacenamiento analítico tras esa elección y mantiene denegado el almacenamiento publicitario. Este control solo corresponde a Clarity, no a todos los servicios de estadísticas o publicidad del sitio."
      ] },
      { id: "ads", title: "Publicidad y pagos opcionales", paragraphs: [
        "Algunas páginas de contenido público muestran anuncios de Google AdSense. Google y sus socios usan cookies publicitarias e identificadores similares (por ejemplo, las cookies IDE, __gads, __gpi y NID de Google) para mostrar anuncios, limitar cuántas veces los ves, medir su rendimiento y, cuando tus opciones lo permiten, personalizarlos según tu actividad. La personalización depende de dónde estés: en el Espacio Económico Europeo, el Reino Unido y Suiza, el mensaje de consentimiento certificado de Google te pregunta primero y, si no aceptas, recibes anuncios no personalizados o limitados. En los estados de EE. UU. con leyes de privacidad, elegir “No vender ni compartir mi información personal” en ese mensaje, o enviar la señal Global Privacy Control desde tu navegador, detiene la publicidad en este sitio durante tu visita. Las páginas dirigidas a niños o a clase nunca muestran anuncios personalizados (por ahora no muestran anuncios). Los anuncios no personalizados también usan cookies para limitar la frecuencia y elaborar informes agregados. Para cambiar tu elección, usa “Opciones de privacidad publicitaria” donde aparezca, desactiva los anuncios personalizados en Mi centro de anuncios de Google (myadcenter.google.com) o bloquea o elimina las cookies en tu navegador. Más información en policies.google.com/technologies/partner-sites. Este control publicitario no cambia los controles separados de estadísticas o reproducción opcional.",
        "Las funciones de pago opcionales de práctica oral usan Stripe cuando están habilitadas. Stripe procesa los datos del pago; nuestra aplicación recibe identificadores y estados del pago o suscripción, no todos los datos de tu tarjeta. Una valoración de utilidad o una respuesta de interés en una función de pago no constituye una compra."
      ] },
      { id: "mediavine", title: "Publicidad programática de Mediavine", paragraphs: [
        "Este sitio web colabora con Mediavine para gestionar la publicidad programática y basada en intereses de terceros que aparece en el sitio. Mediavine muestra contenido y anuncios cuando visitas RandomTopics, y puede utilizar cookies propias y de terceros, píxeles, balizas web, etiquetas y tecnologías similares para mostrar, personalizar, limitar la frecuencia y medir los anuncios. Estas tecnologías pueden recopilar información técnica y de navegación que no te identifica directamente, como tu dirección IP, el tipo y la versión del sistema operativo, el tipo de dispositivo, el tipo de navegador, el idioma del sitio, las URL de referencia, la geolocalización aproximada y la actividad de navegación o interacción con anuncios en distintos sitios web.",
        [
          "Mediavine y sus socios publicitarios (Mediavine Partners) también pueden combinar estos datos técnicos y de cookies con información recopilada de forma independiente de otras fuentes, como identificadores publicitarios o píxeles, para crear segmentos de audiencia y ofrecer publicidad basada en intereses en distintos dispositivos, navegadores y aplicaciones. Para consultar las prácticas específicas de recopilación de datos y la lista completa de socios publicitarios de Mediavine, visita ",
          { label: "Socios publicitarios de Mediavine (https://www.mediavine.com/ad-partners/)", href: "https://www.mediavine.com/ad-partners/" },
          "."
        ],
        [
          "Puedes gestionar o bloquear las cookies desde la configuración de tu navegador, aunque rechazar las cookies no elimina los anuncios de este sitio: seguirás viendo anuncios no personalizados. Para obtener más información sobre la publicidad basada en intereses o darte de baja de los anuncios personalizados de las empresas participantes, puedes utilizar las herramientas de exclusión de ",
          { label: "Network Advertising Initiative (NAI)", href: "https://optout.networkadvertising.org/" },
          ", ",
          { label: "Digital Advertising Alliance (DAA)", href: "https://optout.aboutads.info/" },
          " y ",
          { label: "European Interactive Digital Advertising Alliance (EDAA)", href: "https://www.youronlinechoices.eu/" },
          ". En dispositivos móviles, también puedes utilizar los controles de privacidad publicitaria de tu sistema operativo para limitar el seguimiento."
        ],
        "Si te encuentras en el Espacio Económico Europeo (EEE), el Reino Unido o Suiza, cuentas con derechos en virtud del RGPD (GDPR) y del UK GDPR respecto a los datos personales tratados para publicidad programática, incluidos el derecho a otorgar o retirar tu consentimiento, acceder, rectificar, suprimir, limitar u oponerte al tratamiento y ajustar tus preferencias mediante los controles de consentimiento del sitio. Si resides en California (o en otro estado de EE. UU. con leyes de privacidad aplicables), cuentas con derechos en virtud de la CCPA y la CPRA para conocer qué información personal se recopila o comparte, solicitar el acceso o la eliminación de tus datos y oponerte a la venta o cesión de información personal para publicidad conductual entre contextos —incluso mediante el enlace de opciones de privacidad del sitio o enviando una señal Global Privacy Control (GPC) desde tu navegador— sin discriminación."
      ] },
      { id: "choices", title: "Tus opciones y consultas", paragraphs: [
        "Puedes navegar y generar temas sin utilizar el micrófono, una cuenta de práctica oral ni funciones de pago. Puedes borrar el almacenamiento del navegador, eliminar prácticas del historial y cambiar el permiso de reproducción. Borrar el almacenamiento no elimina por sí solo una práctica del servidor ni cancela una suscripción.",
        "Según dónde te encuentres, puedes tener derechos de acceso, corrección, eliminación u oposición al tratamiento de datos personales. Contáctanos con tu solicitud y la información necesaria para identificar la cuenta o registro; no envíes contraseñas ni datos completos de pago por correo. Esta página no garantiza un plazo concreto de conservación por parte de los proveedores ni que todo tratamiento sea anónimo."
      ] },
      { id: "children", title: "Menores e información sensible", paragraphs: [
        "Las herramientas de temas se dirigen a un público general y pueden utilizarse en clase. Los menores de 13 años no deben usar funciones de grabación, cuenta o pago. Las personas adultas deben revisar el tema y su profundidad antes de usarlo con un grupo. Si crees que un menor ha proporcionado información personal mediante estas funciones, contáctanos para que podamos investigarlo y atenderlo."
      ] }
    ],
    resources: "Información de privacidad de los servicios", contact: "Contacto y actualizaciones", contactText: "Para consultas de privacidad o solicitudes sobre tus datos, utiliza la dirección indicada abajo. Los cambios en esta política se publican aquí con una fecha actualizada.", contactLink: "Página de contacto"
  }
};
