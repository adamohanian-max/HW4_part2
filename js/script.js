/*
  HW4 - Dynamic Multiplication Table (Part 2)
  File:   script.js
  Author: Adam Ohanian
  Email:  adam_ohanian@student.uml.edu
  Date:   2026-06-15

  Description: This script coordinates the UI and validation for Part 2. 
  Key behaviors:
      - Adds custom validation rules (min/max and bounds) via jQuery Validation
      - Renders a concise validation summary below the Generate button
      - Initializes and manages jQuery UI Tabs; each submission creates a new tab
      - Provides Manage Tables entries and single/multi-delete functionality
      - Binds jQuery UI Sliders to inputs (two-way sync)
      - Generates DOM multiplication tables for given row/column ranges
*/

$(function () {
  const $form = $("#tableForm");
  const $errorMessage = $("#error-message");

  // Tabs
  const $tabs = $("#tabs").tabs();
  let tabCount = 0;

  // Validation methods
  $.validator.addMethod("colRangeValid", function () {
    const minCol = parseInt($("#minCol").val(), 10);
    const maxCol = parseInt($("#maxCol").val(), 10);
    if (isNaN(minCol) || isNaN(maxCol)) return true;
    return minCol <= maxCol;
  }, "Minimum column cannot exceed maximum.");

  $.validator.addMethod("rowRangeValid", function () {
    const minRow = parseInt($("#minRow").val(), 10);
    const maxRow = parseInt($("#maxRow").val(), 10);
    if (isNaN(minRow) || isNaN(maxRow)) return true;
    return minRow <= maxRow;
  }, "Minimum row cannot exceed maximum.");

  // Validation rules/messages
  $form.validate({
    rules: {
      minCol: { required: true, number: true, min: -50, max: 50, colRangeValid: true },
      maxCol: { required: true, number: true, min: -50, max: 50, colRangeValid: true },
      minRow: { required: true, number: true, min: -50, max: 50, rowRangeValid: true },
      maxRow: { required: true, number: true, min: -50, max: 50, rowRangeValid: true }
    },
    messages: {
      minCol: { required: "Enter minimum column.", number: "Must be integer.", min: ">= -50", max: "<= 50" },
      maxCol: { required: "Enter maximum column.", number: "Must be integer.", min: ">= -50", max: "<= 50" },
      minRow: { required: "Enter minimum row.", number: "Must be integer.", min: ">= -50", max: "<= 50" },
      maxRow: { required: "Enter maximum row.", number: "Must be integer.", min: ">= -50", max: "<= 50" }
    },
  errorPlacement: function () { /* no inline labels */ },
    invalidHandler: function(event, validator) {
      const errors = validator.errorList || [];
      if (errors.length) {
        const html = '<ul>' + errors.map(e => '<li>' + e.message + '</li>').join('') + '</ul>';
        $errorMessage.html(html);
      } else {
        $errorMessage.empty();
      }
    },
    submitHandler: function () {
      $errorMessage.empty();

      const minCol = parseInt($("#minCol").val(), 10);
      const maxCol = parseInt($("#maxCol").val(), 10);
      const minRow = parseInt($("#minRow").val(), 10);
      const maxRow = parseInt($("#maxRow").val(), 10);

      tabCount++;
      const tabId = 'tab-' + tabCount;
      const tabLabel = `[${minRow},${maxRow}] x [${minCol},${maxCol}]`;
      $("#tabs > ul").append(`<li><a href="#${tabId}">${tabLabel}</a></li>`);

      const table = generateTable(minCol, maxCol, minRow, maxRow);
      const $tabContent = $(`<div id="${tabId}"><button class="delete-tab" type="button">Delete this table</button><div class="table-scroll"></div></div>`);
      $tabContent.find('.table-scroll').append(table);
      $("#tabs").append($tabContent);

      $("#tab-list").append(`<div class="tab-entry"><input type="checkbox" class="tab-checkbox" data-tab="${tabId}"><span>${tabLabel}</span></div>`);

      $tabs.tabs('refresh');
      const lastIndex = $("#tabs ul li").length - 1;
      $tabs.tabs('option', 'active', lastIndex);
    }
  });

  // Delete single tab
  $("#tabs").on('click', '.delete-tab', function () {
    const $tabDiv = $(this).closest("div[id^='tab-']");
    const tabId = $tabDiv.attr('id');
    $("#tabs ul li a").filter((i, a) => $(a).attr('href') === '#' + tabId).parent().remove();
    $tabDiv.remove();
    $("#tab-list").find(`.tab-entry`).has(`.tab-checkbox[data-tab='${tabId}']`).remove();
    $tabs.tabs('refresh');
  });

  // Delete selected tabs
  $("#delete-selected-tabs").on('click', function () {
    $(".tab-checkbox:checked").each(function () {
      const tabId = $(this).data('tab');
      $("#tabs ul li a").filter((i, a) => $(a).attr('href') === '#' + tabId).parent().remove();
      $('#' + tabId).remove();
      $(this).closest('.tab-entry').remove();
    });
    $tabs.tabs('refresh');
  });

  // Sliders
  function setupSlider(inputId, sliderId) {
    const $input = $('#' + inputId);
    const $slider = $('#' + sliderId);
    $slider.slider({ min: -50, max: 50, value: parseInt($input.val(), 10) || 0, slide: function (e, ui) { $input.val(ui.value); $input.valid(); } });
    $input.on('input change', function () { const val = parseInt($input.val(), 10); if (!isNaN(val) && val >= -50 && val <= 50) $slider.slider('value', val); $input.valid(); });
  }

  setupSlider('minCol', 'minColSlider');
  setupSlider('maxCol', 'maxColSlider');
  setupSlider('minRow', 'minRowSlider');
  setupSlider('maxRow', 'maxRowSlider');
});

// Generate table
function generateTable(minCol, maxCol, minRow, maxRow) {
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');
  const headerRow = document.createElement('tr');
  const cornerCell = document.createElement('th'); cornerCell.textContent = ''; headerRow.appendChild(cornerCell);
  for (let col = minCol; col <= maxCol; col++) { const th = document.createElement('th'); th.textContent = col; headerRow.appendChild(th); }
  thead.appendChild(headerRow);
  for (let row = minRow; row <= maxRow; row++) {
    const tr = document.createElement('tr');
    const rowHeader = document.createElement('th'); rowHeader.textContent = row; tr.appendChild(rowHeader);
    for (let col = minCol; col <= maxCol; col++) { const td = document.createElement('td'); td.textContent = row * col; tr.appendChild(td); }
    tbody.appendChild(tr);
  }
  table.appendChild(thead); table.appendChild(tbody); return table;
}