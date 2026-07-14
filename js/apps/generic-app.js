(function () {
  window.GenericApp = {
    create: function (config) {
      return {
        color: config.color || '#8E8E93',
        icon: config.icon || 'apps',
        name: config.name || '应用',

        render: function (container) {
          container.innerHTML = '';

          var view = document.createElement('div');
          view.className = 'generic-app-view';

          var header = document.createElement('div');
          header.className = 'generic-app-header';

          var closeBar = document.createElement('div');
          closeBar.className = 'generic-app-close-bar';
          var closeBtn = document.createElement('div');
          closeBtn.className = 'generic-app-close-btn';
          closeBtn.innerHTML = '<span class="material-symbols-rounded">close</span>';
          closeBtn.addEventListener('click', function () {
            if (window.appLaunch) window.appLaunch.close();
          });
          closeBar.appendChild(closeBtn);
          header.appendChild(closeBar);

          var title = document.createElement('div');
          title.className = 'generic-app-title';
          title.textContent = config.name;
          header.appendChild(title);

          view.appendChild(header);

          var content = document.createElement('div');
          content.className = 'generic-app-content';

          if (config.items) {
            var list = document.createElement('div');
            list.className = 'generic-app-list';

            config.items.forEach(function (item) {
              var row = document.createElement('div');
              row.className = 'generic-app-list-item';

              var iconWrap = document.createElement('div');
              iconWrap.className = 'generic-app-list-icon';
              iconWrap.style.background = item.color || config.color;
              iconWrap.innerHTML = '<span class="material-symbols-rounded">' + item.icon + '</span>';
              row.appendChild(iconWrap);

              var label = document.createElement('span');
              label.className = 'generic-app-list-label';
              label.textContent = item.label;
              row.appendChild(label);

              if (item.value) {
                var val = document.createElement('span');
                val.className = 'generic-app-list-value';
                val.textContent = item.value;
                row.appendChild(val);
              }

              list.appendChild(row);
            });

            content.appendChild(list);
          }

          if (config.cards) {
            config.cards.forEach(function (card) {
              var cardEl = document.createElement('div');
              cardEl.className = 'generic-app-card';

              var cardTitle = document.createElement('div');
              cardTitle.className = 'generic-app-card-title';
              cardTitle.textContent = card.title;
              cardEl.appendChild(cardTitle);

              var cardSub = document.createElement('div');
              cardSub.className = 'generic-app-card-sub';
              cardSub.textContent = card.sub || '';
              cardEl.appendChild(cardSub);

              content.appendChild(cardEl);
            });
          }

          if (!config.items && !config.cards) {
            var empty = document.createElement('div');
            empty.className = 'generic-app-empty';
            empty.innerHTML =
              '<span class="material-symbols-rounded">' + (config.icon || 'apps') + '</span>' +
              '<div class="generic-app-empty-text">' + (config.emptyText || '暂无内容') + '</div>';
            content.appendChild(empty);
          }

          view.appendChild(content);
          container.appendChild(view);
        }
      };
    }
  };
})();