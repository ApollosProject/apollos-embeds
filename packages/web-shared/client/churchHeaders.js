// Send x-church only when we have a church. With no church (the apex and www
// landing), fetch would send the string "undefined", which the API rejects and
// which blanked the page (APO-20377). Without the header the API answers fine.
const churchHeaders = (church) => (church ? { 'x-church': church } : {});

export default churchHeaders;
