import { renderToString } from 'react-dom/server';
import { Home, NotFound } from './App';

export const home = () => renderToString(<Home />);
export const notFound = () => renderToString(<NotFound />);
