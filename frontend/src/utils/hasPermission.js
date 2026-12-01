export const hasPermission = (permissions, module, action = "view") => {
  return (
    permissions?.some(
      (item) => item.module === module && item.actions?.includes(action),
    ) || false
  );
};
