const React = window.React;

const RouterContext = React.createContext(null);

function splitPath(pathname){
  return pathname.replace(/\/+$/, '') || '/';
}

function matchRoute(pattern, pathname){
  const cleanPattern = splitPath(pattern);
  const cleanPath = splitPath(pathname);
  if(cleanPattern === '*') return {};
  if(cleanPattern === cleanPath) return {};

  const patternParts = cleanPattern.split('/').filter(Boolean);
  const pathParts = cleanPath.split('/').filter(Boolean);
  if(patternParts.length !== pathParts.length) return null;

  const params = {};
  for(let i = 0; i < patternParts.length; i++){
    const patternPart = patternParts[i];
    const pathPart = pathParts[i];
    if(patternPart.startsWith(':')){
      params[patternPart.slice(1)] = decodeURIComponent(pathPart);
    } else if(patternPart !== pathPart){
      return null;
    }
  }
  return params;
}

function BrowserRouter({ children }){
  const [locationState, setLocationState] = React.useState({
    pathname: window.location.pathname,
    search: window.location.search
  });

  React.useEffect(() => {
    const onPop = () => setLocationState({ pathname: window.location.pathname, search: window.location.search });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  function navigate(to){
    window.history.pushState(null, '', to);
    setLocationState({ pathname: window.location.pathname, search: window.location.search });
  }

  return <RouterContext.Provider value={{ ...locationState, navigate, params:{} }}>{children}</RouterContext.Provider>;
}

function Link({ to, className, children, onClick, ...props }){
  const router = React.useContext(RouterContext);
  return <a href={to} className={className} onClick={(event) => {
    if(onClick) onClick(event);
    if(event.defaultPrevented) return;
    event.preventDefault();
    router.navigate(to);
  }} {...props}>{children}</a>;
}

function NavLink({ to, className, children, ...props }){
  const router = React.useContext(RouterContext);
  const [toPath, toSearch = ''] = to.split('?');
  const active = toSearch
    ? splitPath(router.pathname) === splitPath(toPath) && router.search === `?${toSearch}`
    : splitPath(router.pathname) === splitPath(toPath) && !router.search;
  const finalClass = typeof className === 'function' ? className({ isActive: active }) : `${className || ''}${active ? ' active' : ''}`;
  return <Link to={to} className={finalClass} {...props}>{children}</Link>;
}

function Route(){ return null; }

function Routes({ children }){
  const router = React.useContext(RouterContext);
  const routeList = React.Children.toArray(children);
  let fallback = null;

  for(const route of routeList){
    const path = route.props.path;
    if(path === '*'){
      fallback = route;
      continue;
    }
    const params = matchRoute(path, router.pathname);
    if(params){
      return <RouterContext.Provider value={{ ...router, params }}>{route.props.element}</RouterContext.Provider>;
    }
  }

  return fallback ? fallback.props.element : null;
}

function useNavigate(){
  return React.useContext(RouterContext).navigate;
}

function useParams(){
  return React.useContext(RouterContext).params || {};
}

function useSearchParams(){
  const router = React.useContext(RouterContext);
  const params = new URLSearchParams(router.search || '');
  return [params];
}

function useLocation(){
  const router = React.useContext(RouterContext);
  return { pathname: router.pathname, search: router.search };
}

window.ReactRouterDOM = { BrowserRouter, Routes, Route, Link, NavLink, useNavigate, useParams, useSearchParams, useLocation };
