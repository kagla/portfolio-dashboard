import { memo } from "react";

export default memo(function Footer() {
  return (
    <footer
      className="border-t border-gray-200 bg-white py-4 dark:border-gray-700 dark:bg-gray-900"
      role="contentinfo"
    >
      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        &copy; {new Date().getFullYear()} Portfolio Dashboard. All rights
        reserved.
      </p>
    </footer>
  );
});
