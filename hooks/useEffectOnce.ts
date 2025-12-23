import React from 'react';

const useEffectOnce = (callback: () => void, when: boolean = true) => {
  const hasRunOnce = React.useRef(false);
  React.useEffect(() => {
    if (when && !hasRunOnce.current) {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      callback();
      hasRunOnce.current = true;
    }
  }, [when, callback]);
};

export default useEffectOnce;
