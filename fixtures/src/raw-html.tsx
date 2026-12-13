export const a = <div dangerouslySetInnerHTML={{ __html: "x" }} />;
// eslint-disable-next-line no-restricted-syntax -- html is sanitised with DOMPurify upstream
export const b = <div dangerouslySetInnerHTML={{ __html: "y" }} />;
